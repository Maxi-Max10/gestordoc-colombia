sap.ui.define([
    "sap/base/security/encodeXML",
    "gestordoccolombia/controller/helpers/cyrgoAmendmentGenerator"
], function (encodeXML, cyrgoAmendmentGenerator) {
    "use strict";

    const DOCUMENT = {
        title: "Otro Sí - Alimentación Sucursales",
        template: "Otro_Si_Alimentacion_Sucursales_Cyrgo.docx",
        fileSuffix: "Otro_Si_Alimentacion_Sucursales",
        contentWidth: 700,
        render
    };

    function onDownloadPDFOtroSiAlimentacionSucursales(oController, sButtonId, mOptions) {
        return cyrgoAmendmentGenerator.generate(oController, sButtonId, mOptions, DOCUMENT);
    }

    function render({ name, nationalId, date, employerSignature }) {
        const sNombre = encodeXML(name);
        const sCedula = encodeXML(nationalId);
        const sDia = encodeXML(date.day);
        const sMes = encodeXML(date.month);
        const sMesMayus = encodeXML(date.month.toLocaleUpperCase("es-CO"));
        const sAnio = encodeXML(date.year);

        return `
            <div style="font-size:14.67px;line-height:1.24;text-align:justify;">
                <header style="margin:0 0 18px;text-align:center;font-weight:700;">
                    <p style="margin:0;">OTROSÍ AL CONTRATO DE TRABAJO SUSCRITO ENTRE</p>
                    <p style="margin:0;">CYRGO S.A.S. Y ${sNombre}</p>
                </header>
                <p style="margin:0 0 9px;">
                    Entre las partes que conforman el contrato de trabajo, de una parte, <strong>CYRGO S.A.S.</strong>
                    representada legalmente por <strong>DANIEL EDUARDO NUNCIRA AGUDELO</strong>, identificado como aparece
                    al pie de su firma, en calidad de <strong>EMPLEADOR</strong> y <strong>${sNombre}</strong> identificado como
                    aparece al pie de su firma, en calidad de <strong>EL TRABAJADOR</strong>, hemos convenido de manera libre y
                    voluntaria suscribir un acuerdo provisto de las siguientes cláusulas:
                </p>
                <p style="margin:0 0 9px;">
                    <strong>PRIMERA:</strong> A partir del <strong>${sDia} DE ${sMesMayus} DE ${sAnio}</strong> el
                    <strong>EMPLEADOR</strong> por mera liberalidad, reconocerá a favor del <strong>TRABAJADOR</strong>, un
                    <strong>AUXILIO MENSUAL EXTRALEGAL DE ALIMENTACIÓN NO SALARIAL</strong> que asciende a la suma de
                    <strong>SETENTA Y DOS MIL PESOS M/CTE ($72.000)</strong>. Valor que se pagará mensualmente mediante
                    consignación en la cuenta de ahorro de nómina del <strong>TRABAJADOR</strong>.
                </p>
                <p style="margin:0 0 9px;">
                    <strong>PARÁGRAFO PRIMERO:</strong> <strong>LAS PARTES</strong> convienen y así lo hacen constar mediante este
                    acuerdo, que el auxilio extralegal de alimentación que se otorga, en tanto constituye un subsidio de
                    alimentación que no tiene por finalidad retribuir de manera directa el servicio, no constituye salario
                    para ningún efecto legal conforme a lo estipulado en el artículo 128 del C.S.T.
                </p>
                <p style="margin:0 0 9px;">
                    <strong>PARÁGRAFO SEGUNDO:</strong> Las partes acuerdan que en cualquier momento <strong>EL EMPLEADOR</strong>
                    unilateralmente podrá modificar, suprimir, eliminar o sustituir el <strong>AUXILIO EXTRALEGAL DE
                    ALIMENTACIÓN</strong> sin ningún tipo de restricción o condicionamiento y sin que se entienda como una
                    desmejora contractual, debido a que es un auxilio que se concede por mera liberalidad por parte de
                    <strong>EL EMPLEADOR</strong>. Para esto, bastará con que <strong>EL EMPLEADOR</strong> notifique de forma
                    oportuna a <strong>EL TRABAJADOR</strong>.
                </p>
                <p style="margin:0 0 9px;">
                    <strong>SEGUNDA:</strong> Este acuerdo adicional forma parte integral del contrato individual de trabajo
                    suscrito entre <strong>EL TRABAJADOR</strong> y <strong>EL EMPLEADOR</strong>, y por consiguiente reemplaza
                    y deja sin efectos cualquier pacto verbal o escrito acordado con anterioridad, sobre los mismos aspectos.
                    Cualquier otro pacto que no haya sido objeto de modificación por parte del presente acuerdo continuará vigente.
                </p>
                <p style="margin:0 0 9px;">
                    <strong>TERCERA:</strong> La presente modificación obedece al principio de bilateralidad contractual y es
                    resultado de la libre voluntad de las partes contractuales, de tal manera que <strong>EL TRABAJADOR</strong>
                    expresa su absoluta conformidad con el presente acuerdo y manifiesta que el mismo no constituye modificación
                    unilateral ni desmejora de sus condiciones de trabajo y remuneración por parte de la Empresa.
                </p>
                <p style="margin:0 0 10px;">
                    Las partes suscriben el presente documento en señal de entendimiento y aceptación,
                    a los ${sDia} del mes de ${sMes} de ${sAnio}.
                </p>
                <div style="display:flex;gap:24px;text-align:left;">
                    <div style="flex:1;min-width:0;">
                        <div style="height:76px;box-sizing:border-box;display:flex;align-items:flex-end;border-bottom:1px solid #000;">
                            <img src="${encodeXML(employerSignature)}" alt="Firma del empleador"
                                style="display:block;width:128px;height:auto;" />
                        </div>
                        <strong>DANIEL EDUARDO NUNCIRA AGUDELO</strong><br>
                        <strong>CC: 74.371.977</strong><br>
                        <strong>Representante Legal CYRGO S.A.S.</strong>
                    </div>
                    <div style="flex:1;min-width:0;">
                        <div data-employee-signature style="height:76px;box-sizing:border-box;border-bottom:1px solid #000;"></div>
                        <strong>${sNombre}</strong><br>
                        <strong>C.C. No. ${sCedula}</strong>
                    </div>
                </div>
            </div>`;
    }

    return { onDownloadPDFOtroSiAlimentacionSucursales };
});
