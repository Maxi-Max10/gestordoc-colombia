sap.ui.define([
    "sap/base/security/encodeXML",
    "gestordoccolombia/controller/helpers/cyrgoAmendmentGenerator"
], function (encodeXML, cyrgoAmendmentGenerator) {
    "use strict";

    const DOCUMENT = {
        title: "Otro Sí - Movilización",
        template: "4. Otro Sí al contrato de trabajo - MOVILIZACIÓN.docx",
        fileSuffix: "Otro_Si_Movilizacion",
        contentWidth: 700,
        employerSignaturePath: "img/firma_Oscar_Cyrgo.png",
        getData,
        render
    };

    function onDownloadPDFOtroSiMovilizacion(oController, sButtonId, mOptions) {
        return cyrgoAmendmentGenerator.generate(oController, sButtonId, mOptions, DOCUMENT);
    }

    function getData(oController, user) {
        const salary = Number(user.paycompvalue);
        const missing = [];
        if (!Number.isFinite(salary) || Math.round(salary) <= 0) missing.push("salario básico");
        if (!String(user.nationalId ?? "").trim()) missing.push("cédula");
        if (!String(user.ciudadFirma ?? "").trim()) missing.push("ciudad de firma");
        if (missing.length) {
            const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.userId;
            throw Object.assign(new Error(`Faltan datos válidos de ${missing.join(", ")} para ${name}.`), {
                code: "MISSING_DOCUMENT_DATA"
            });
        }

        return {
            sSalario: oController.formatSalary(salary).replace(/^\$\s+/, "$"),
            sSalarioLetras: oController.convertNumberToWords(salary).replace(/ COLOMBIANOS$/, "")
        };
    }

    function render({ name, nationalId, city, date, employerSignature, data }) {
        const sNombre = encodeXML(name);
        const sCedula = encodeXML(nationalId);
        const sCiudad = encodeXML(city);
        const sDia = `<strong>${encodeXML(date.day)}</strong>`;
        const sMes = `<strong>${encodeXML(date.month)}</strong>`;
        const sAnio = `<strong>${encodeXML(date.year)}</strong>`;
        const sFecha = `${sDia} de ${sMes} de ${sAnio}`;
        const sMonto = `${encodeXML(data.sSalarioLetras)} (${encodeXML(data.sSalario)})`;
        const paragraphStyle = "margin:0 0 9px;";

        return `
            <div style="font-size:14.67px;line-height:1.24;text-align:justify;">
                <header style="margin:0 0 16px;text-align:center;font-weight:700;">
                    <p style="margin:0;">OTROSÍ AL CONTRATO DE TRABAJO</p>
                    <p style="margin:0;">AUXILIO EXTRALEGAL DE MOVILIZACIÓN NO SALARIAL.</p>
                </header>
                <p style="${paragraphStyle}">
                    Entre <strong>${sNombre}</strong>, identificado(a) con C.C. <strong>${sCedula}</strong> quien actúa
                    en nombre propio y en adelante se denominará <strong>EL TRABAJADOR</strong> y
                    <strong>OSCAR FRANCISCO GOMEZ ROCHA</strong> quien actúa como Representante de la sociedad
                    <strong>CYRGO S.A.S.</strong>, y que en adelante se denominará <strong>EL EMPLEADOR</strong>,
                    se ha convenido de manera libre y espontánea lo siguiente:
                </p>
                <p style="${paragraphStyle}">
                    <strong>CLÁUSULA PRIMERA.-</strong> EL EMPLEADOR por mera liberalidad y teniendo en consideración la
                    necesidad que tiene EL TRABAJADOR de desplazarse a diferentes lugares por virtud del cargo que
                    desempeña, y con el objeto de proporcionar un instrumento que le permita cumplir los fines de su cargo,
                    otorga a EL TRABAJADOR un auxilio extralegal de movilización no salarial.
                </p>
                <p style="${paragraphStyle}">
                    En consecuencia, de lo anterior, las partes reconocen y ratifican que a partir del día ${sFecha},
                    EL EMPLEADOR podrá reconocer al TRABAJADOR por mera liberalidad un auxilio mensual extralegal
                    de movilización no salarial equivalente a una suma de <strong>${sMonto}</strong>, monto que
                    mensualmente será consignado a la cuenta de nómina del colaborador.
                </p>
                <p style="${paragraphStyle}">
                    <strong>PARÁGRAFO PRIMERO.-</strong> El auxilio reconocido al TRABAJADOR en la presente cláusula se
                    concede como un acto de mera liberalidad del EMPLEADOR y no como contraprestación del servicio;
                    las partes de manera expresa reconocen, acuerdan, ratifican y aceptan que el auxilio mencionado en
                    la presente cláusula no constituye salario, ni factor salarial, prestacional o indemnizatorio
                    para la liquidación de acreencias laborales, de conformidad con lo establecido por los artículos
                    128 y 129 del Código Sustantivo del Trabajo, norma subrogada por los artículos 15 y 16 de la ley 50
                    de 1990 y el artículo 17 de la Ley 344 de 1996.
                </p>
                <p style="${paragraphStyle}">
                    <strong>PARÁGRAFO SEGUNDO.-</strong> Al ser el auxilio referenciado en la presente cláusula otorgado
                    por mera liberalidad del EMPLEADOR, EL EMPLEADOR conserva la facultad de modificarlo o suprimirlo
                    en cualquier momento.
                </p>
                <p style="${paragraphStyle}">
                    <strong>CLÁUSULA SEGUNDA.-</strong> El auxilio extralegal se reconocerá siempre y cuando
                    EL TRABAJADOR esté prestando los servicios efectivamente al EMPLEADOR, por tanto en periodos de
                    vacaciones, incapacidades, licencias, etc., este auxilio no se reconocerá.
                </p>
                <p style="${paragraphStyle}">
                    <strong>CLÁUSULA TERCERA:</strong> Las partes declaran y así lo hacen constar que el presente auxilio,
                    en tanto deriva de la mera liberalidad del EL EMPLEADOR, podrá ser modificado o eliminado de manera
                    unilateral por EL EMPLEADOR cuando las necesidades así lo ameriten, sin que por ello se entienda
                    desmejora en las condiciones del trabajador.
                </p>
                <p style="${paragraphStyle}">
                    <strong>CLÁUSULA CUARTA-</strong> Las partes aceptan de mutuo acuerdo, de forma libre y voluntaria
                    lo acordado en el presente documento.
                </p>
                <p style="margin:0 0 14px;">
                    En señal de aceptación de lo aquí acordado se firma en la ciudad de <strong>${sCiudad}</strong>
                    a los ${sDia} días del mes de ${sMes} de ${sAnio}.
                </p>
                <div style="display:flex;gap:26px;text-align:left;">
                    <div style="flex:1;min-width:0;">
                        <strong>EL EMPLEADOR</strong>
                        <div style="height:91px;box-sizing:border-box;display:flex;align-items:flex-end;border-bottom:1px solid #000;">
                            <img src="${encodeXML(employerSignature)}" alt="Firma del representante de Cyrgo"
                                style="display:block;width:153px;height:auto;" />
                        </div>
                        <strong>OSCAR FRANCISCO GOMEZ ROCHA</strong><br>
                        Representante Legal CYRGO S.A.S.<br>
                        C.C. No. 80.235.302
                    </div>
                    <div style="flex:1;min-width:0;">
                        <strong>EL TRABAJADOR</strong>
                        <div data-employee-signature style="height:91px;box-sizing:border-box;border-bottom:1px solid #000;"></div>
                        <strong>${sNombre}</strong><br>
                        C.C. No. ${sCedula}
                    </div>
                </div>
            </div>`;
    }

    return { onDownloadPDFOtroSiMovilizacion };
});
