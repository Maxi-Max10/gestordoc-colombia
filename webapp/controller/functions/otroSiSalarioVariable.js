sap.ui.define([
    "sap/base/security/encodeXML",
    "gestordoccolombia/controller/helpers/cyrgoAmendmentGenerator"
], function (encodeXML, cyrgoAmendmentGenerator) {
    "use strict";

    const DOCUMENT = {
        title: "Otro Sí - Salario Variable",
        template: "3. OTROSÍ SALARIO VARIABLE CYRGO.docx",
        fileSuffix: "Otro_Si_Salario_Variable",
        contentWidth: 700,
        employerSignaturePath: "img/firma_Oscar_Cyrgo.png",
        getData,
        render
    };

    function onDownloadPDFOtroSiSalarioVariable(oController, sButtonId, mOptions) {
        return cyrgoAmendmentGenerator.generate(oController, sButtonId, mOptions, DOCUMENT);
    }

    function getData(oController, user) {
        const salary = Number(user.paycompvalue);
        const hireDate = [user.originalStartDate, user.hireDateRaw, user.hireDatesimpl]
            .filter(Boolean)
            .map(value => new Date(value))
            .find(value => Number.isFinite(value.getTime()));

        const missing = [];
        if (!Number.isFinite(salary) || Math.round(salary) <= 0) missing.push("salario básico");
        if (!hireDate) missing.push("fecha de contratación");
        if (!String(user.nationalId ?? "").trim()) missing.push("cédula");
        if (missing.length) {
            const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.userId;
            throw Object.assign(new Error(`Faltan datos válidos de ${missing.join(" y ")} para ${name}.`), {
                code: "MISSING_DOCUMENT_DATA"
            });
        }

        return {
            sFechaContratacion: new Intl.DateTimeFormat("es-CO", {
                day: "2-digit", month: "long", year: "numeric", timeZone: "UTC"
            }).format(hireDate),
            sSalario: oController.formatSalary(salary).replace(/^\$\s+/, "$"),
            sSalarioLetras: oController.convertNumberToWords(salary).replace(/ COLOMBIANOS$/, "")
        };
    }

    function render({ name, nationalId, date, employerSignature, data }) {
        const sNombre = encodeXML(name);
        const sCedula = encodeXML(nationalId);
        const sFechaContratacion = encodeXML(data.sFechaContratacion);
        const sSalario = encodeXML(data.sSalario);
        const sSalarioLetras = encodeXML(data.sSalarioLetras);
        const sFechaFirma = `<strong>${encodeXML(date.day)}</strong> días del mes de <strong>${encodeXML(date.month)}</strong> de <strong>${encodeXML(date.year)}</strong>`;
        const sBodyStyle = "font-size:14.67px;line-height:1.27;text-align:justify;";
        const sParagraphStyle = "margin:0 0 10px;";

        return [
            `<div style="${sBodyStyle}">
                <p style="margin:0 0 18px;text-align:center;font-weight:700;">
                    CLÁUSULA ADICIONAL AL CONTRATO DE TRABAJO SUSCRITO ENTRE ${sNombre} Y CYRGO S.A.S.
                </p>
                <p style="${sParagraphStyle}">
                    Entre las partes que conforman el contrato de trabajo, de un lado <strong>CYRGO S.A.S.</strong>
                    representada en el presente acto por <strong>OSCAR FRANCISCO GOMEZ ROCHA</strong>, identificado como aparece
                    al pie de su firma y quien en adelante se denominará “EL EMPLEADOR” y del otro lado <strong>${sNombre}</strong>,
                    identificado como aparece al pie de su firma y quien en adelante se denominará “EL TRABAJADOR”, y en su conjunto
                    denominadas “LAS PARTES”, suscribimos el presente documento de ratificación de las condiciones contractuales
                    teniendo en cuenta las siguientes
                </p>
                <p style="${sParagraphStyle}"><strong>CONSIDERACIONES:</strong></p>
                <p style="${sParagraphStyle}">
                    LAS PARTES suscribieron contrato de trabajo a término Indefinido el <strong>${sFechaContratacion}</strong>.
                    Las Partes desean dar claridad a la estructura de remuneración del trabajador que consiste en un esquema mixto
                    de salario fijo y variable con las condiciones que se establecerán en el presente documento.
                </p>
                <p style="${sParagraphStyle}">Teniendo en cuenta las anteriores consideraciones, LAS PARTES llegan al siguiente</p>
                <p style="${sParagraphStyle}"><strong>ACUERDO:</strong></p>
                <p style="${sParagraphStyle}">
                    <strong>PRIMERO:</strong> LAS PARTES ratifican en forma libre y voluntaria, que el TRABAJADOR devengará un
                    esquema de remuneración mixta consistente en salario fijo y variable de acuerdo con los indicadores fijados,
                    a título de contraprestación única por la prestación de sus servicios.
                </p>
                <p style="${sParagraphStyle}">
                    <strong>SEGUNDO:</strong> EL EMPLEADOR pagará al TRABAJADOR a título de contraprestación única por la prestación
                    de sus servicios lo siguiente:
                </p>
                <p style="${sParagraphStyle}">
                    <strong>SALARIO BÁSICO:</strong> EL TRABAJADOR recibirá como remuneración ordinaria a sus servicios,
                    un salario básico ordinario mensual en dinero de <strong>${sSalarioLetras} (${sSalario})</strong>.
                    Dentro de este pago se encuentra incluida la remuneración de los descansos dominicales y festivos de que
                    tratan los capítulos I y II del título VII del Código Sustantivo del Trabajo. Es de señalar que el salario
                    básico remunera el desempeño básico del trabajador, las labores administrativas, complementarias, conexas
                    y anexas al cargo desempeñado, así como en términos generales, toda la gestión que el trabajador deba
                    realizar para garantizar las metas presupuestales.
                </p>
                <p style="margin:0;">
                    <strong>SALARIO VARIABLE:</strong> Adicional a su salario básico ordinario, EL TRABAJADOR recibirá una
                    remuneración variable. En este sentido, las condiciones de este pago entre las que se encuentran, entre
                    otras, el valor, base, causación y pago están contempladas en la Política de Salario Variable por
                    Cumplimiento de Metas del EMPLEADOR, Por lo tanto, EL TRABAJADOR declara aceptar y conocer la totalidad
                    de las condiciones.
                </p>
            </div>`,
            `<div style="${sBodyStyle}">
                <p style="${sParagraphStyle}">
                    <strong>PARÁGRAFO PRIMERO.</strong> Se conviene que el 82.5% de los ingresos que llegase a recibir por concepto
                    de salario variable, cualquiera que sea la modalidad que se acuerde, constituye remuneración ordinaria
                    y el 17.5% restante, estará destinada a remunerar los días dominicales y festivos de que tratan los
                    Capítulos I y II del Título VII del Código Sustantivo del Trabajo.
                </p>
                <p style="${sParagraphStyle}">
                    <strong>PARÁGRAFO SEGUNDO. IUS VARIANDI REMUNERATIVO.</strong> Las partes en este contrato convienen que El
                    EMPLEADOR podrá en cualquier momento, y así lo deja en libertad EL TRABAJADOR, efectuar modificaciones a
                    las políticas, valores, condiciones y requisitos para la causación y pago de comisiones, las cuales le
                    serán oportunamente informadas al TRABAJADOR. El esquema de remuneración variable será el que para tal
                    efecto unilateralmente determine la empresa y cuyos lineamientos se encuentran en la POLÍTICA DE SALARIO
                    VARIABLE POR CUMPLIMIENTO DE METAS, que el trabajador manifiesta conocer de forma integral al momento de
                    suscribir el presente otrosí al contrato de trabajo.
                </p>
                <p style="${sParagraphStyle}">
                    <strong>TERCERO. -INTEGRALIDAD DEL CONTRATO:</strong> Este acuerdo adicional forma parte integral del contrato
                    individual de trabajo suscrito entre EL TRABAJADOR y EL EMPLEADOR y por consiguiente remplaza y deja sin
                    efecto cualquier acuerdo previo al que hayan llegado las partes sobre remuneración y/o pago de comisiones
                    o cualquier modalidad de salario variable previamente acordada.
                </p>
                <p style="${sParagraphStyle}">
                    <strong>CUARTO. - NO MODIFICACIÓN DE OTRAS CLÁUSULAS:</strong> Las demás condiciones contractuales que no
                    fueron objeto de mención en el presente documento, no sufren modificación alguna respecto de lo
                    originalmente pactado. El presente acuerdo obedece al principio de bilateralidad contractual y es resultado
                    de la libre voluntad de las partes contractuales, de tal manera que EL TRABAJADOR expresa su absoluta
                    conformidad con el presente acuerdo y manifiesta que el mismo no constituye modificación unilateral de
                    sus condiciones de trabajo y remuneración por parte de EL EMPLEADOR.
                </p>
                <p style="${sParagraphStyle}">
                    <strong>QUINTO:</strong> EL presente acuerdo obedece al principio de bilateralidad contractual y es resultado
                    de la libre voluntad de las partes contractuales, de tal manera que el TRABAJADOR expresa su absoluta
                    conformidad con la presente ratificación y manifiesta que el mismo no constituye modificación unilateral
                    de sus condiciones de trabajo y remuneración por parte del EMPLEADOR.
                </p>
                <p style="margin:0 0 16px;">
                    En señal de aceptación de las condiciones estipuladas en el presente se firma a los ${sFechaFirma}.
                </p>
                <div style="display:flex;gap:24px;text-align:left;">
                    <div style="flex:1;min-width:0;">
                        <strong>POR LA EMPRESA</strong>
                        <div style="height:76px;box-sizing:border-box;display:flex;align-items:flex-end;border-bottom:1px solid #000;">
                            <img src="${encodeXML(employerSignature)}" alt="Firma del representante de Cyrgo"
                                style="display:block;width:153px;height:auto;" />
                        </div>
                        <strong>OSCAR FRANCISCO GOMEZ</strong><br>
                        C.C. 74.371.977<br>
                        Representante Legal<br>
                        Cyrgo S.A.S.
                    </div>
                    <div style="flex:1;min-width:0;">
                        <strong>EL TRABAJADOR</strong>
                        <div data-employee-signature style="height:76px;box-sizing:border-box;border-bottom:1px solid #000;"></div>
                        <strong>${sNombre}</strong><br>
                        C.C. ${sCedula}
                    </div>
                </div>
            </div>`
        ];
    }

    return { onDownloadPDFOtroSiSalarioVariable };
});
