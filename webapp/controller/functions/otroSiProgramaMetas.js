sap.ui.define([
    "sap/base/security/encodeXML",
    "gestordoccolombia/controller/helpers/cyrgoAmendmentGenerator"
], function (encodeXML, cyrgoAmendmentGenerator) {
    "use strict";

    const DOCUMENT = {
        title: "Otro Sí - Programa Metas",
        template: "Otro_Si_Programa_Metas_Cyrgo.docx",
        fileSuffix: "Otro_Si_Programa_Metas",
        formatTitleDate,
        render
    };

    function onDownloadPDFOtroSiProgramaMetas(oController, sButtonId, mOptions) {
        return cyrgoAmendmentGenerator.generate(oController, sButtonId, mOptions, DOCUMENT);
    }

    function formatTitleDate(date) {
        return `${date.day} días del mes de ${date.month} de ${date.year}`.toLocaleUpperCase("es-CO");
    }

    function render({ name, nationalId, city, date, employerSignature }) {
        const titleDate = formatTitleDate(date);
        const sFecha = `<strong>${encodeXML(date.day)}</strong> días del mes de <strong>${encodeXML(date.month)}</strong> de <strong>${encodeXML(date.year)}</strong>`;
        return `
            <header style="margin:0 0 26px;text-align:center;font-size:14.67px;font-weight:700;line-height:1.15;">
                <p style="margin:0 0 10px;">OTROSÍ AL CONTRATO DE TRABAJO SUSCRITO ENTRE CYRGO S.A.S. Y</p>
                <p style="margin:0;">${encodeXML(name)}, CC. ${encodeXML(nationalId)}, FIRMADO EL ${encodeXML(titleDate)}.</p>
            </header>
            <p style="margin:0 0 20px;text-align:justify;">
                Las partes acuerdan que la bonificación que pueda recibir el trabajador como resultado de su
                participación en el Programa Metas, no constituye salario para ningún efecto legal de
                conformidad con el Artículo 128 del CST, subrogado por el Artículo 15 de la Ley 50 de 1990,
                debido a que se debe a mera liberalidad de la compañía.
            </p>
            <p style="margin:0 0 20px;text-align:justify;">
                Para constancia de lo anterior, se firma este documento en dos ejemplares de un mismo tenor,
                en ${encodeXML(city)}, a los ${sFecha}.
            </p>
            <p style="margin:0 0 24px;">Cordialmente,</p>
            <div style="display:flex;gap:36px;font-size:15px;">
                <div style="flex:1;">
                    <div style="height:80px;display:flex;align-items:flex-end;">
                        <img src="${encodeXML(employerSignature)}" alt="Firma del empleador"
                            style="display:block;width:146px;height:auto;" />
                    </div>
                    <strong>EMPLEADOR CYRGO S.A.S.</strong><br>
                    NIT. 860.009.694-2
                </div>
                <div style="flex:1;">
                    <div data-employee-signature style="height:80px;box-sizing:border-box;border-bottom:1px solid #000;"></div>
                    <strong>COLABORADOR</strong><br>
                    CC. ${encodeXML(nationalId)}
                </div>
            </div>`;
    }

    return { onDownloadPDFOtroSiProgramaMetas };
});
