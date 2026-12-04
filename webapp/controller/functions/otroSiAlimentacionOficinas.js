sap.ui.define([
    "sap/base/security/encodeXML",
    "gestordoccolombia/controller/helpers/cyrgoAmendmentGenerator"
], function (encodeXML, cyrgoAmendmentGenerator) {
    "use strict";

    const DOCUMENT = {
        title: "Otro Sí - Alimentación Oficinas",
        template: "Otro_Si_Alimentacion_Oficinas_Cyrgo.docx",
        fileSuffix: "Otro_Si_Alimentacion_Oficinas",
        render
    };

    function onDownloadPDFOtroSiAlimentacionOficinas(oController, sButtonId, mOptions) {
        return cyrgoAmendmentGenerator.generate(oController, sButtonId, mOptions, DOCUMENT);
    }

    function render({ name, nationalId, city, date, employerSignature }) {
        const sNombre = encodeXML(name);
        const sCedula = encodeXML(nationalId);
        const sCiudad = encodeXML(city);
        const sDia = encodeXML(date.day);
        const sMes = encodeXML(date.month);
        const sAnio = encodeXML(date.year);

        return `
            <div style="font-size:14.67px;line-height:1.4;text-align:justify;">
                <p style="margin:0 0 18px;text-align:center;font-weight:700;">OTROSÍ AL CONTRATO DE TRABAJO</p>
                <p style="margin:0 0 12px;">
                    En Bogotá, a los ${sDia} días del mes de ${sMes} de ${sAnio}, se reunieron por una parte
                    <strong>${sNombre}</strong> identificado (a) como aparece al pie de su firma y quien actúa en su propio nombre
                    y por la otra, <strong>DANIEL EDUARDO NUNCIRA AGUDELO</strong> identificado con la CC No. 79.553.641
                    y quien actúa en representación del empleador <strong>CYRGO S.A.S.</strong>, con el fin de suscribir
                    un acuerdo provisto de las siguientes cláusulas:
                </p>
                <p style="margin:0 0 12px;">
                    <strong>PRIMERA:</strong> El empleador de mera liberalidad y como parte de su política de bienestar
                    otorga al trabajador un auxilio de alimentación.
                </p>
                <p style="margin:0 0 12px;">
                    Con esta finalidad, las partes han convenido que por cada día laborado el trabajador recibe un valor de
                    <strong>QUINCE MIL PESOS MCTE. ($15.000,00)</strong> por día trabajado, por medio de una tarjeta recargable
                    con la cual podrá acceder a comprar alimentos en los establecimientos que tengan y acepten el convenio
                    con la entidad expendedora de la tarjeta.
                </p>
                <p style="margin:0 0 12px;">
                    <strong>SEGUNDA:</strong> Las partes convienen y así lo hacen constar que el beneficio extralegal que mediante
                    este acuerdo se otorga, en tanto constituye un subsidio de alimentación que no tiene por finalidad retribuir
                    de manera directa el servicio, no constituye salario para ningún efecto legal conforme a lo estipulado en el
                    artículo 15 de la Ley 50 de 1990.
                </p>
                <p style="margin:0 0 12px;">
                    <strong>TERCERA:</strong> Las partes declaran y así lo hacen constar que el presente beneficio, en tanto deriva
                    de la mera liberalidad de la empresa, podrá ser modificado o eliminado de manera unilateral por la compañía
                    cuando las necesidades así lo ameriten, sin que por ello se entienda desmejora en las condiciones del trabajador.
                </p>
                <p style="margin:0 0 12px;">
                    Ratifico que, desde el primer pago recibido por concepto de auxilio de alimentación, este fue pactado como
                    no salarial por las partes.
                </p>
                <p style="margin:0 0 10px;">
                    En constancia se firma en la ciudad de <strong>${sCiudad}</strong>,
                    <strong>${sDia} de ${sMes} de ${sAnio}</strong>.
                </p>
                <div style="display:flex;gap:24px;text-align:left;">
                    <div style="flex:1;min-width:0;">
                        <div style="height:76px;display:flex;align-items:flex-end;">
                            <img src="${encodeXML(employerSignature)}" alt="Firma del empleador"
                                style="display:block;width:136px;height:auto;" />
                        </div>
                        <strong>DANIEL EDUARDO NUNCIRA AGUDELO</strong><br>
                        79.553.641<br>
                        <strong>CYRGO S.A.S.</strong>
                    </div>
                    <div style="flex:1;min-width:0;">
                        <div data-employee-signature style="height:76px;box-sizing:border-box;border-bottom:1px solid #000;"></div>
                        <strong>${sNombre}</strong><br>
                        C.C. No. ${sCedula}
                    </div>
                </div>
            </div>`;
    }

    return { onDownloadPDFOtroSiAlimentacionOficinas };
});
