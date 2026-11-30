/*global QUnit*/
sap.ui.define([
  "sap/m/MessageToast",
  "gestordoccolombia/controller/functions/contratoTerminoFijo",
  "gestordoccolombia/controller/functions/contratoTerminoIndef",
  "gestordoccolombia/controller/functions/contratoIndefIntegral",
  "gestordoccolombia/controller/functions/contratoAprendizajeLectivo",
  "gestordoccolombia/controller/functions/contratoAprendizajeProductivo",
  "gestordoccolombia/controller/functions/otroSiAlimentacion10",
  "gestordoccolombia/controller/functions/otroSiAlimentacion11",
  "gestordoccolombia/controller/functions/otroSiAlimentacion15",
  "gestordoccolombia/controller/functions/otroSiRodamiento",
  "gestordoccolombia/controller/functions/otroSiProgramaMetas",
  "gestordoccolombia/controller/functions/otroSiAlimentacionOficinas",
  "gestordoccolombia/controller/functions/otroSiAlimentacionSucursales",
  "gestordoccolombia/controller/functions/otroSiSalarioVariable",
  "gestordoccolombia/controller/functions/otroSiMovilizacion"
], function () {
  "use strict";
  const MessageToast = arguments[0];
  const aGenerators = Array.prototype.slice.call(arguments, 1);
  QUnit.module("Selección de colaboradores en generadores de DocuSign");
  QUnit.test("Los generadores respetan la selección filtrada y mantienen la selección habitual", async function (assert) {
    const fnOriginalToast = MessageToast.show;
    MessageToast.show = () => {};
    try {
      for (const oGenerator of aGenerators) {
        const sMethod = Object.keys(oGenerator)[0];
        let iReads = 0;
        const oController = {
          _ensurePdfToolkit: async () => {},
          _pdfLibRef: {},
          _html2canvasRef: {},
          getSelectedUsers: () => { iReads++; return []; }
        };
        await oGenerator[sMethod](oController, "docusignDataInfo", {
          returnPdfDocuments: true, throwErrors: true, selectedUsers: []
        });
        assert.strictEqual(iReads, 0, sMethod + " respeta la selección explícita");
        await oGenerator[sMethod](oController, "docusignDataInfo", {
          returnPdfDocuments: true, throwErrors: true
        });
        assert.strictEqual(iReads, 1, sMethod + " conserva la selección por defecto");
      }
    } finally {
      MessageToast.show = fnOriginalToast;
    }
  });
});
