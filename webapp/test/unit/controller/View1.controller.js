/*global QUnit*/
sap.ui.define([
  "gestordoccolombia/controller/View1.controller",
  "sap/m/CustomListItem",
  "sap/m/VBox",
  "sap/m/Text",
  "sap/m/SearchField",
  "sap/ui/layout/Grid",
  "sap/m/MessageToast",
  "sap/m/MessageBox",
  "gestordoccolombia/service/CpiService",
  "gestordoccolombia/controller/functions/contratoTerminoFijo",
  "gestordoccolombia/controller/functions/contratoIndefIntegral"
], function (Controller, CustomListItem, VBox, Text, SearchField, Grid, MessageToast, MessageBox, CpiService, contratoTerminoFijo, contratoIndefIntegral) {
  "use strict";

  QUnit.module("Paginación de colaboradores");

  QUnit.test("Consulta la continuación de SuccessFactors con los filtros originales", async function (assert) {
    const oController = new Controller();
    const aCalls = [];
    const oModel = {
      read(sPath, mOptions) {
        aCalls.push({ path: sPath, params: mOptions.urlParameters });
        if (aCalls.length === 1) {
          mOptions.success({
            results: [{ userId: "primero" }],
            __next: "https://successfactors.example/odata/v2/User?$skiptoken=parte%2Bdos%3D"
          });
        } else {
          mOptions.success({ results: [{ userId: "segundo" }] });
        }
      }
    };
    const mFilter = { "$filter": "status eq 't'", "$select": "userId,custom02" };

    const oData = await oController._readEmployeePages(oModel, mFilter);

    assert.deepEqual(oData.results.map(user => user.userId), ["primero", "segundo"]);
    assert.deepEqual(aCalls, [
      { path: "/User", params: mFilter },
      { path: "/User", params: { ...mFilter, "$skiptoken": "parte+dos=" } }
    ]);
    oController.destroy();
  });

  QUnit.module("Grupos y búsqueda de documentos", {
    beforeEach: function () {
      this.controller = new Controller();
      this.controls = {};
      this.root = new VBox();
      const add = (sId, oControl) => {
        this.controls[sId] = oControl;
        this.root.addItem(oControl);
      };
      this.controller.byId = sId => this.controls[sId];
      this.controller._getDocumentSearchCards().forEach(oCard => {
        add(oCard.id, new CustomListItem({ visible: false }));
      });
      this.controller._getDocumentGroups().forEach(oGroup => {
        add(oGroup.key + "Grid", new Grid());
        add(oGroup.key + "Section", new VBox({ visible: false }));
        add(oGroup.key + "Count", new Text());
      });
      add("documentHiddenCards", new VBox({ visible: false }));
      add("documentNoResults", new VBox({ visible: false }));
      ["documentSearch", "headerDocumentSearch", "mobileHeaderDocumentSearch"].forEach(sId => {
        add(sId, new SearchField());
      });
      this.allow = aIds => { this.controller._allowedDocumentIds = new Set(aIds); };
      this.allowAll = () => this.allow(this.controller._getDocumentSearchCards().map(oCard => oCard.id));
      this.search = sValue => this.controller.onDocumentSearch({
        getParameter: sName => sName === "newValue" ? sValue : undefined
      });
    },
    afterEach: function () {
      this.root.destroy();
      this.controller.destroy();
    }
  });

  QUnit.test("Oculta los documentos hasta conocer los permisos", function (assert) {
    this.search("");
    assert.strictEqual(this.controls.documentHiddenCards.getItems().length, 22);
    assert.notOk(this.controls.contractsSection.getVisible());
    assert.notOk(this.controls.onboardingSection.getVisible());
    assert.notOk(this.controls.offboardingSection.getVisible());
  });

  QUnit.test("Distribuye los 22 documentos sin duplicados y actualiza contadores", function (assert) {
    this.allowAll();
    this.search("");
    assert.strictEqual(this.controls.contractsGrid.getContent().length, 5);
    assert.strictEqual(this.controls.onboardingGrid.getContent().length, 16);
    assert.strictEqual(this.controls.offboardingGrid.getContent().length, 1);
    assert.strictEqual(this.controls.contractsCount.getText(), "5 documentos");
    assert.strictEqual(this.controls.offboardingCount.getText(), "1 documento");
    assert.strictEqual(this.controls.documentHiddenCards.getItems().length, 0);
    const aItems = ["contracts", "onboarding", "offboarding"].flatMap(sKey => this.controls[sKey + "Grid"].getContent());
    assert.strictEqual(new Set(aItems).size, 22);
  });

  QUnit.test("Busca por categoría y sincroniza los tres buscadores", function (assert) {
    this.allowAll();
    this.search("Ingresos");
    assert.strictEqual(this.controls.onboardingGrid.getContent().length, 16);
    assert.notOk(this.controls.contractsSection.getVisible());
    assert.notOk(this.controls.offboardingSection.getVisible());
    assert.strictEqual(this.controls.onboardingCount.getText(), "16 documentos");
    ["documentSearch", "headerDocumentSearch", "mobileHeaderDocumentSearch"].forEach(sId => {
      assert.strictEqual(this.controls[sId].getValue(), "Ingresos");
    });
    this.search("Contratos");
    assert.strictEqual(this.controls.contractsGrid.getContent().length, 5);
    this.search("Retiros");
    assert.strictEqual(this.controls.offboardingGrid.getContent().length, 1);
  });

  QUnit.test("Buscar y limpiar conserva los permisos y el orden", function (assert) {
    this.allow(["customListItemContratoTerminoFijo", "customListItemCompromisoEtica", "customListItemProtocoloRecibo"]);
    this.search("");
    const aOriginalOrder = this.controls.onboardingGrid.getContent().slice();
    this.search("  ÉTICA  ");
    assert.deepEqual(this.controls.onboardingGrid.getContent(), [this.controls.customListItemCompromisoEtica]);
    assert.strictEqual(this.controls.onboardingCount.getText(), "1 documento");
    this.search("retiro");
    assert.ok(this.controls.documentNoResults.getVisible());
    assert.notOk(this.controls.offboardingSection.getVisible());
    this.search("");
    assert.deepEqual(this.controls.onboardingGrid.getContent(), aOriginalOrder);
    assert.strictEqual(this.controls.contractsGrid.getContent().length, 1);
    assert.notOk(this.controls.offboardingSection.getVisible());
    assert.notOk(this.controls.documentNoResults.getVisible());
    assert.strictEqual(this.controls.documentHiddenCards.getItems().length, 19);
  });

  QUnit.module("Validación de destinatarios antes de enviar a DocuSign", {
    beforeEach: function () {
      this.controller = new Controller();
      this.controller._currentCategory = "contratoTerminoFijo";
      this.controller.getSelectedUsers = () => this.documents.map(oDocument => oDocument.user);
      this.controller._openDocumentProgress = () => {};
      this.controller._stopDocumentProgressPulse = () => {};
      this.controller._updateDocumentProgress = () => {};
      this.controller._waitDocumentProgressCloseDelay = async () => {};
      this.controller._closeDocumentProgress = () => { this.progressClosed = true; };
      this.originalGenerator = contratoTerminoFijo.onDownloadPDFContratoTerminoFijo;
      this.originalIntegralGenerator = contratoIndefIntegral.onDownloadPDFContratoIndefIntegral;
      this.originalSend = CpiService.sendTerminoFijoToCPI;
      this.originalToast = MessageToast.show;
      this.originalWarning = MessageBox.warning;
      this.originalFetch = window.fetch;
      this.emailQueries = 0;
      window.fetch = async () => {
        this.emailQueries++;
        return { ok: true, json: async () => ({ d: { results: [] } }) };
      };
      this.documents = [];
      this.sent = [];
      this.messages = [];
      this.warnings = [];
      this.generate = async (oController, sButtonId, oOptions) => {
        this.generatedUsers = oOptions.selectedUsers;
        return this.documents.filter(oDocument => oOptions.selectedUsers.includes(oDocument.user));
      };
      contratoTerminoFijo.onDownloadPDFContratoTerminoFijo = this.generate;
      CpiService.sendTerminoFijoToCPI = async oPayload => { this.sent.push(oPayload); return {}; };
      MessageToast.show = sText => this.messages.push(sText);
      MessageBox.warning = sText => this.warnings.push(sText);
      this.document = oUser => ({ user: oUser, pdfBytes: "JVBERi0xLjQK", fileName: "prueba.pdf" });
    },
    afterEach: function () {
      contratoTerminoFijo.onDownloadPDFContratoTerminoFijo = this.originalGenerator;
      contratoIndefIntegral.onDownloadPDFContratoIndefIntegral = this.originalIntegralGenerator;
      CpiService.sendTerminoFijoToCPI = this.originalSend;
      MessageToast.show = this.originalToast;
      MessageBox.warning = this.originalWarning;
      window.fetch = this.originalFetch;
      this.controller.destroy();
    }
  });

  [false, true].forEach(bMissingFirst => {
    QUnit.test("Omite al colaborador sin correo y envía al válido: " + (bMissingFirst ? "omitido primero" : "omitido último"), async function (assert) {
      this.controller._currentCategory = "contratoIndefIntegral";
      contratoIndefIntegral.onDownloadPDFContratoIndefIntegral = this.generate;
      const oValid = this.document({ userId: "VALIDO", firstName: "Con correo", personalEmail: "personal@example.test" });
      const oMissing = this.document({ userId: "SIN_CORREO", firstName: "Sin correo" });
      this.documents = bMissingFirst ? [oMissing, oValid] : [oValid, oMissing];
      await this.controller.onSendToDocusign();
      assert.strictEqual(this.sent.length, 1);
      assert.strictEqual(this.sent[0].employee.userId, "VALIDO");
      assert.deepEqual(this.generatedUsers, [oValid.user]);
      assert.strictEqual(this.controller.getSelectedUsers().length, 2, "Conserva la selección original");
      assert.ok(this.warnings[0].includes("1 documento enviado"));
      assert.ok(this.warnings[0].includes("Sin correo"));
      assert.ok(this.warnings[0].includes("no tiene correo personal ni empresarial"));
      assert.ok(this.progressClosed);
    });
  });

  QUnit.test("Si todos carecen de correo, informa cada omisión sin generar ni enviar", async function (assert) {
    this.documents = [this.document({ firstName: "Primero" }), this.document({ firstName: "Segundo" })];
    await this.controller.onSendToDocusign();
    assert.strictEqual(this.sent.length, 0);
    assert.strictEqual(this.generatedUsers, undefined);
    assert.ok(this.warnings[0].includes("No se envió ningún documento"));
    assert.ok(this.warnings[0].includes("Primero"));
    assert.ok(this.warnings[0].includes("Segundo"));
    assert.ok(this.progressClosed);
  });

  QUnit.test("Un fallo de consulta sin empresarial omite solo a ese colaborador", async function (assert) {
    window.fetch = async () => ({ ok: false, status: 403 });
    this.documents = [
      this.document({ userId: "SIN_CONSULTA", firstName: "Consulta fallida" }),
      this.document({ userId: "VALIDO", personalEmail: "personal@example.test" })
    ];
    await this.controller.onSendToDocusign();
    assert.strictEqual(this.sent.length, 1);
    assert.strictEqual(this.sent[0].employee.userId, "VALIDO");
    assert.ok(this.warnings[0].includes("No se pudo consultar el correo personal"));
    assert.ok(this.warnings[0].includes("Consulta fallida"));
  });

  QUnit.test("Si falla CPI, el resumen distingue los enviados de los omitidos y del error", async function (assert) {
    this.documents = [
      this.document({ firstName: "Sin correo" }),
      this.document({ personalEmail: "primero@example.test" }),
      this.document({ personalEmail: "segundo@example.test" })
    ];
    CpiService.sendTerminoFijoToCPI = async oPayload => {
      if (this.sent.length === 1) throw new Error("Error simulado de CPI");
      this.sent.push(oPayload);
      return {};
    };
    await this.controller.onSendToDocusign();
    assert.strictEqual(this.sent.length, 1);
    assert.ok(this.warnings[0].includes("1 documento enviado"));
    assert.ok(this.warnings[0].includes("No se pudo enviar el documento"));
    assert.ok(this.warnings[0].includes("Sin correo"));
    assert.ok(this.progressClosed);
  });

  QUnit.test("Contrato integral sin correos avisa antes de intentar generar el PDF", async function (assert) {
    this.controller._currentCategory = "contratoIndefIntegral";
    this.documents = [this.document({ userId: "PRUEBA", firstName: "Colaborador", lastName: "Sin correo" })];
    let bGeneratorCalled = false;
    contratoIndefIntegral.onDownloadPDFContratoIndefIntegral = async () => {
      bGeneratorCalled = true;
      throw new Error("Fallo previo al validar el destinatario");
    };
    await this.controller.onSendToDocusign();
    assert.notOk(bGeneratorCalled, "No intenta generar el contrato sin un destinatario disponible");
    assert.strictEqual(this.sent.length, 0);
    assert.ok(this.warnings[0].includes("no tiene correo personal ni empresarial"));
    assert.ok(this.warnings[0].includes("Colaborador Sin correo"));
    assert.ok(this.progressClosed);
  });

  QUnit.test("Contrato integral con empresarial reutiliza el correo validado sin repetir la consulta", async function (assert) {
    this.controller._currentCategory = "contratoIndefIntegral";
    this.documents = [this.document({ userId: "PRUEBA", email: "empresa@example.test" })];
    contratoIndefIntegral.onDownloadPDFContratoIndefIntegral = this.generate;
    await this.controller.onSendToDocusign();
    assert.strictEqual(this.sent.length, 1);
    assert.strictEqual(this.sent[0].employee.email, "empresa@example.test");
    assert.strictEqual(this.emailQueries, 1);
    assert.ok(this.progressClosed);
  });

  QUnit.test("Distingue un fallo del PDF integral de un error de correo o de envío", async function (assert) {
    this.controller._currentCategory = "contratoIndefIntegral";
    this.documents = [this.document({ email: "empresa@example.test" })];
    contratoIndefIntegral.onDownloadPDFContratoIndefIntegral = async () => { throw new Error("Detalle interno del PDF"); };
    await this.controller.onSendToDocusign();
    assert.strictEqual(this.sent.length, 0);
    assert.strictEqual(this.messages[0], "No se pudo generar el PDF para DocuSign. Inténtalo nuevamente.");
    assert.ok(this.progressClosed);
  });

  QUnit.test("Un lote válido conserva la prioridad personal y la alternativa empresarial", async function (assert) {
    this.documents = [
      this.document({ personalEmail: "personal@example.test", email: "empresa@example.test" }),
      this.document({ email: "empresa@example.test" })
    ];
    await this.controller.onSendToDocusign();
    assert.deepEqual(this.sent.map(oPayload => oPayload.employee.email), ["personal@example.test", "empresa@example.test"]);
    assert.ok(this.messages[0].includes("2 documentos enviados"));
    assert.ok(this.progressClosed);
  });
});
