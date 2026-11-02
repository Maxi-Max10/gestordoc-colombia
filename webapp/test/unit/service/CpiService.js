/*global QUnit*/
sap.ui.define([
  "gestordoccolombia/service/CpiService"
], function (CpiService) {
  "use strict";

  async function expectEmailError(assert, oPromise, sCode, sMessage) {
    try {
      await oPromise;
      assert.ok(false, "Debe rechazar el envío sin correo disponible");
    } catch (oError) {
      assert.strictEqual(oError.code, sCode);
      if (sMessage) assert.ok(oError.message.includes(sMessage));
    }
  }

  QUnit.module("Correo del firmante de DocuSign", {
    beforeEach: function () {
      this.originalFetch = window.fetch;
      this.requests = [];
      this.response = { ok: true, json: async () => ({ d: { results: [] } }) };
      window.fetch = async (sUrl, oOptions) => {
        this.requests.push({ url: sUrl, options: oOptions });
        if (this.fetchError) throw this.fetchError;
        return this.response;
      };
      this.build = oUser => CpiService.buildDocusignPayload({
        user: oUser,
        pdfBytes: "JVBERi0xLjQK",
        fileName: "prueba.pdf"
      }, CpiService.DOCUMENT_TYPES.CONTRATO_TERMINO_FIJO);
    },
    afterEach: function () {
      window.fetch = this.originalFetch;
    }
  });

  QUnit.test("Prioriza el personal y elimina espacios sin consultar de nuevo", async function (assert) {
    const oPayload = await this.build({ personalEmail: "  personal@example.test  ", email: "laboral@example.test" });
    assert.strictEqual(oPayload.employee.email, "personal@example.test");
    assert.strictEqual(oPayload.employee.workEmail, "laboral@example.test");
    assert.strictEqual(this.requests.length, 0);
  });

  QUnit.test("Usa el personal consultado aunque exista un correo empresarial", async function (assert) {
    this.response.json = async () => ({ d: { results: [{ emailAddress: " personal@example.test " }] } });
    const oPayload = await this.build({ userId: "PRUEBA", email: "laboral@example.test" });
    assert.strictEqual(oPayload.employee.email, "personal@example.test");
    assert.strictEqual(this.requests.length, 1);
    assert.ok(this.requests[0].url.includes("/PerEmail?"));
  });

  QUnit.test("Sin personal usa el empresarial y omite campos con solo espacios", async function (assert) {
    const oPayload = await this.build({
      userId: "PRUEBA", personalEmail: "  ", email: "  ", businessEmail: " laboral@example.test "
    });
    assert.strictEqual(oPayload.employee.email, "laboral@example.test");
    assert.strictEqual(oPayload.employee.personalEmail, "");
    assert.strictEqual(this.requests.length, 1);
  });

  QUnit.test("Un error HTTP al consultar el personal permite usar el empresarial", async function (assert) {
    this.response = { ok: false, status: 403 };
    const oPayload = await this.build({ userId: "PRUEBA", email: "laboral@example.test" });
    assert.strictEqual(oPayload.employee.email, "laboral@example.test");
    assert.strictEqual(oPayload.employee.personalEmail, "");
  });

  QUnit.test("Un error de red al consultar el personal permite usar el empresarial", async function (assert) {
    this.fetchError = new Error("Sin conexión");
    const oPayload = await this.build({ userId: "PRUEBA", defaultEmail: "laboral@example.test" });
    assert.strictEqual(oPayload.employee.email, "laboral@example.test");
  });

  QUnit.test("Sin ningún correo bloquea la preparación e identifica al colaborador", async function (assert) {
    await expectEmailError(assert,
      this.build({ userId: "PRUEBA", firstName: "Colaborador", lastName: "Prueba", personalEmail: " " }),
      "MISSING_SIGNER_EMAIL", "Colaborador Prueba");
    assert.notOk(this.requests.some(oRequest => oRequest.options?.method === "POST"));
  });

  QUnit.test("Distingue una consulta fallida de la ausencia de correo registrado", async function (assert) {
    this.response = { ok: false, status: 500 };
    await expectEmailError(assert, this.build({ userId: "PRUEBA" }),
      "PERSONAL_EMAIL_LOOKUP_FAILED", "No se pudo consultar");
    assert.notOk(this.requests.some(oRequest => oRequest.options?.method === "POST"));
  });

  QUnit.test("Reutiliza el destinatario validado para el mismo colaborador", async function (assert) {
    const oUser = { userId: "PRUEBA", email: "laboral@example.test" };
    const oRecipient = await CpiService.resolveDocusignRecipient(oUser);
    const oPayload = await CpiService.buildDocusignPayload({ user: oUser, pdfBytes: "JVBERi0xLjQK" },
      CpiService.DOCUMENT_TYPES.CONTRATO_INDEFINIDO_INTEGRAL, oRecipient);
    assert.strictEqual(oPayload.employee.email, "laboral@example.test");
    assert.strictEqual(this.requests.length, 1);
  });

  QUnit.test("Un destinatario validado no se reutiliza para otro colaborador", async function (assert) {
    const oRecipient = await CpiService.resolveDocusignRecipient({ userId: "PRIMERO", personalEmail: "primero@example.test" });
    const oPayload = await CpiService.buildDocusignPayload({
      user: { userId: "SEGUNDO", personalEmail: "segundo@example.test" }, pdfBytes: "JVBERi0xLjQK"
    }, CpiService.DOCUMENT_TYPES.CONTRATO_INDEFINIDO_INTEGRAL, oRecipient);
    assert.strictEqual(oPayload.employee.userId, "SEGUNDO");
    assert.strictEqual(oPayload.employee.email, "segundo@example.test");
  });

  QUnit.test("El método de envío también rechaza un destinatario vacío sin llamar a CPI", async function (assert) {
    await expectEmailError(assert,
      CpiService.sendTerminoFijoToCPI({ employee: { userId: "PRUEBA", email: " " } }),
      "MISSING_SIGNER_EMAIL");
    assert.strictEqual(this.requests.length, 0);
  });
});
