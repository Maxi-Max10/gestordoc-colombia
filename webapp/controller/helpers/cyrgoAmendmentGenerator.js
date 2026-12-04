sap.ui.define([
    "sap/m/MessageToast",
    "gestordoccolombia/controller/helpers/wordGenerator"
], function (MessageToast, wordGenerator) {
    "use strict";

    async function generate(oController, sButtonId, mOptions, mDocument) {
        const { returnPdfDocuments, selectedUsers } = mOptions || {};
        const aUsers = Array.isArray(selectedUsers) ? selectedUsers : oController.getSelectedUsers();
        if (!aUsers.length) {
            MessageToast.show("Seleccione al menos un colaborador.");
            return [];
        }
        if (aUsers.some(oUser => oUser.company !== "CO24")) {
            throw new Error(`El documento ${mDocument.title} corresponde a colaboradores de Cyrgo.`);
        }

        const sModule = "gestordoccolombia/";
        const aDateParts = new Intl.DateTimeFormat("es-CO", {
            day: "2-digit", month: "long", year: "numeric", timeZone: "America/Bogota"
        }).formatToParts(new Date());
        const oFechaFirma = Object.fromEntries(aDateParts
            .filter(oPart => oPart.type !== "literal")
            .map(oPart => [oPart.type, oPart.value]));
        const aDocuments = [];
        const aInputs = aUsers.map(user => ({
            user,
            name: [user.firstName, user.lastName].filter(Boolean).join(" "),
            fileBase: [user.firstName, user.lastName, mDocument.fileSuffix].filter(Boolean).join("_"),
            data: mDocument.getData?.(oController, user)
        }));

        if (sButtonId.includes("wordDataInfo")) {
            const sTemplate = sap.ui.require.toUrl(sModule + "templates/word/" + mDocument.template);
            for (const { user, name, fileBase, data } of aInputs) {
                await wordGenerator.generateWord({
                    templatePath: sTemplate,
                    fileName: fileBase + ".docx",
                    addSignatureGap: false,
                    data: {
                        sNombre: name.toLocaleUpperCase("es-CO"),
                        sCedula: user.nationalId,
                        sCiudadFirma: user.ciudadFirma,
                        localDateLong: mDocument.formatTitleDate?.(oFechaFirma),
                        fechaFirma: oFechaFirma,
                        ...data
                    }
                });
            }
            return;
        }

        const { PDFLib, html2canvas } = await oController._ensurePdfToolkit();
        const oResponse = await fetch(sap.ui.require.toUrl(sModule + "templates/pdf/Cyrgo.pdf"));
        if (!oResponse.ok) {
            throw new Error(`No se pudo cargar la plantilla PDF de Cyrgo (${oResponse.status}).`);
        }
        const oLetterhead = await PDFLib.PDFDocument.load(await oResponse.arrayBuffer());
        const sFirmaEmpleador = sap.ui.require.toUrl(sModule +
            (mDocument.employerSignaturePath || "img/firma_Daniel_Cyrgo.jpg"));

        for (const { user, name, fileBase, data } of aInputs) {
            const aContent = [mDocument.render({
                name: name.toLocaleUpperCase("es-CO"),
                nationalId: String(user.nationalId || ""),
                city: user.ciudadFirma || "",
                date: oFechaFirma,
                employerSignature: sFirmaEmpleador,
                data
            })].flat();

            const oPDF = await PDFLib.PDFDocument.create();
            oPDF.setTitle(`${mDocument.title} - ${name}`);
            const aPages = await oPDF.copyPages(oLetterhead, aContent.map(() => 0));

            const aRenderedPages = [];
            for (const markup of aContent) {
                aRenderedPages.push(await renderContent(html2canvas, markup, mDocument.contentWidth));
            }

            const { width, height } = aPages[0].getSize();
            const iContentTop = height - 96;
            const nScale = Math.min(...aRenderedPages.map(({ canvas }) =>
                Math.min((width - 144) / canvas.width, (iContentTop - 140) / canvas.height)));

            for (const [i, { canvas, signature }] of aRenderedPages.entries()) {
                const oPage = oPDF.addPage(aPages[i]);
                const oImage = await oPDF.embedPng(canvas.toDataURL("image/png"));
                const nWidth = oImage.width * nScale;
                const nHeight = oImage.height * nScale;
                const nLeft = (width - nWidth) / 2;

                oPage.drawImage(oImage, { x: nLeft, y: iContentTop - nHeight, width: nWidth, height: nHeight });
                if (returnPdfDocuments && signature) {
                    oPage.drawText("[[FIRMA_EMPLEADO]]", {
                        x: nLeft + signature.x * nWidth,
                        y: iContentTop - signature.y * nHeight,
                        size: 6,
                        opacity: 0
                    });
                }
            }

            const pdfBytes = await oPDF.save();
            const blob = new Blob([pdfBytes], { type: "application/pdf" });
            const fileName = fileBase + ".pdf";
            if (returnPdfDocuments) {
                aDocuments.push({ user, fileName, blob, pdfBytes });
            } else {
                const oLink = document.createElement("a");
                oLink.href = URL.createObjectURL(blob);
                oLink.download = fileName;
                oLink.click();
                URL.revokeObjectURL(oLink.href);
            }
        }

        return aDocuments;
    }

    async function renderContent(html2canvas, sContent, contentWidth = 624) {
        const oContent = document.createElement("div");
        oContent.style.cssText = `position:absolute;left:-10000px;top:0;width:${contentWidth}px;` +
            "font:16px/1.5 Arial,sans-serif;color:#000;overflow-wrap:anywhere;";
        oContent.innerHTML = sContent;

        document.body.appendChild(oContent);
        try {
            await Promise.all(Array.from(oContent.querySelectorAll("img"), image => image.decode()));
            const oBounds = oContent.getBoundingClientRect();
            const oSignature = oContent.querySelector("[data-employee-signature]")?.getBoundingClientRect();
            const canvas = await html2canvas(oContent, { scale: 2, backgroundColor: null });
            return {
                canvas,
                signature: oSignature && {
                    x: (oSignature.left - oBounds.left) / oBounds.width,
                    // Deja un margen corto entre el botón de DocuSign y la línea de firma.
                    y: (oSignature.bottom - oBounds.top - 8) / oBounds.height
                }
            };
        } finally {
            oContent.remove();
        }
    }

    return { generate };
});
