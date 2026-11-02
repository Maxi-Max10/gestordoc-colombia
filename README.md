## Application Details
|               |
| ------------- |
|**Generation Date and Time**<br>Wed Feb 19 2025 13:45:10 GMT+0000 (Coordinated Universal Time)|
|**App Generator**<br>@sap/generator-fiori-freestyle|
|**App Generator Version**<br>1.16.3|
|**Generation Platform**<br>SAP Business Application Studio|
|**Template Used**<br>simple|
|**Service Type**<br>SAP System (ABAP On Premise)|
|**Service URL**<br>https://api17preview.sapsf.com/odata/v2/|
|**Module Name**<br>gestordoc|
|**Application Title**<br>Gestor Documental|
|**Namespace**<br>|
|**UI5 Theme**<br>sap_horizon|
|**UI5 Version**<br>1.132.1|
|**Enable Code Assist Libraries**<br>False|
|**Enable TypeScript**<br>False|
|**Add Eslint configuration**<br>False|

## gestordoc

Gestor Documental

### Starting the generated app

-   This app has been generated using the SAP Fiori tools - App Generator, as part of the SAP Fiori tools suite.  In order to launch the generated app, simply run the following from the generated app root folder:

```
    npm start
```

- It is also possible to run the application using mock data that reflects the OData Service URL supplied during application generation.  In order to run the application with Mock Data, run the following from the generated app root folder:

```
    npm run start-mock
```

#### Usuario de prueba en la vista previa

En localhost y en la vista previa de SAP Business Application Studio, la app
carga `exgisella` desde `webapp/localService/currentUser.json`, porque el servidor
de desarrollo no ofrece `/user-api/currentUser`. Para probar otro usuario,
cambia el campo `name` por su username o userId de SuccessFactors y recarga la app.
La identidad se resuelve en SSFF y sus grupos y perfil se consultan normalmente;
la vista previa necesita conexión a la destination `SSFF_API`.

El despliegue en BTP utiliza `/user-api/currentUser`. El build de Cloud Foundry
excluye `localService`, incluido el archivo del usuario de prueba.

#### Pre-requisites:

1. Active NodeJS LTS (Long Term Support) version and associated supported NPM version.  (See https://nodejs.org)
