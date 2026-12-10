# Booking of Rooms API

## Beskrivning

Detta projekt är ett backend-API för en bokningsplattform för coworking spaces.

API:et gör det möjligt för användare att registrera sig, logga in, se tillgängliga rum och hantera sina bokningar. Administratörer kan hantera rum och användarkonton.

## Tekniker

- Node.js
- Express
- TypeScript
- MongoDB
- Mongoose
- JWT för autentisering
- bcrypt för lösenordskryptering
- Redis för cachelagring
- Socket.IO för realtidskommunikation

## Funktioner

- Registrering och inloggning av användare.
- Autentisering med JWT.
- Rollbaserad behörighet för användare och administratörer.
- Administratörer kan skapa, visa, uppdatera och ta bort rum.
- Användare kan skapa och hantera sina bokningar.
- Kontroll av att ett rum inte är dubbelbokat.
- Realtidsnotifieringar när bokningar skapas, ändras eller tas bort.
- Cachelagring med Redis.
- Loggning och felhantering.

## Autentisering och användare

API:et använder JWT (JSON Web Token) för att autentisera användare.

### Registrering

**POST /api/auth/register**

Används för att skapa ett nytt användarkonto.

Lösenordet hashats med bcrypt innan det sparas i databasen.

### Inloggning

**POST /api/auth/login**

Används för att logga in med användarnamn och lösenord.

Vid lyckad inloggning returneras en JWT-token som används för att komma åt skyddade endpoints.

### Användarroller

API:et har två användarroller:

- **User:** Kan skapa och hantera sina egna bokningar.
- **Admin:** Har behörighet att hantera rum och användarkonton samt se alla bokningar.

### Hantera användarkonton (Endast Admin)

**GET /api/users**

Hämtar en lista över alla användare. Lösenorden visas inte i svaret.

**DELETE /api/users/:id**

Tar bort ett användarkonto baserat på användarens ID. Användarens bokningar tas också bort. En administratör kan inte ta bort sitt eget konto.

## Rumsfunktioner

Inloggade användare kan hämta rum. Endast administratörer kan skapa, uppdatera och ta bort rum.

### Hämta alla rum

**GET /api/rooms**

Hämtar en lista över alla rum i databasen.

### Skapa ett rum

**POST /api/rooms**

Skapar ett nytt rum. Endast administratörer har behörighet.

### Uppdatera ett rum

**PUT /api/rooms/:id**

Uppdaterar information om ett befintligt rum. Endast administratörer har behörighet.

### Ta bort ett rum

**DELETE /api/rooms/:id**

Tar bort ett rum från databasen. Endast administratörer har behörighet.

### Information om rum

Varje rum innehåller följande information:

- **name:** Rummets namn.
- **capacity:** Hur många personer rummet rymmer.
- **type:** Typ av rum, exempelvis workspace eller conference.

## Bokningsfunktioner

Användare kan skapa och hantera sina egna rumsbokningar. Administratörer kan hantera alla bokningar.

### Hämta bokningar

**GET /api/bookings**

Hämtar bokningar. Vanliga användare ser sina egna bokningar, medan administratörer kan se alla bokningar.

### Skapa en bokning

**POST /api/bookings**

Skapar en ny bokning genom att ange vilket rum som ska bokas samt start- och sluttid.

API:et kontrollerar att rummet är ledigt under den valda tiden för att förhindra dubbelbokningar.

### Uppdatera en bokning

**PUT /api/bookings/:id**

Uppdaterar en befintlig bokning. Användaren kan ändra sina egna bokningar och administratörer kan ändra alla bokningar.

### Ta bort en bokning

**DELETE /api/bookings/:id**

Tar bort en bokning. Användaren kan ta bort sina egna bokningar och administratörer kan ta bort alla bokningar.

### Information om bokningar

Varje bokning innehåller:

- **roomId:** ID för det bokade rummet.
- **userId:** ID för användaren som gjort bokningen.
- **startTime:** Bokningens starttid.
- **endTime:** Bokningens sluttid.

## Cachelagring med Redis

Projektet använder Redis för att cachelagra information och minska antalet förfrågningar till MongoDB.

Följande information cachelagras:

- Rumsinformation.
- Bokningsinformation.

Cachen har en giltighetstid på 60 sekunder.

När rum eller bokningar skapas, uppdateras eller tas bort rensas relevant cache för att säkerställa att aktuell information hämtas.

## Realtidskommunikation med Socket.IO

Projektet använder Socket.IO för att skicka realtidsnotifieringar när bokningar förändras.

Följande händelser skickas:

- **bookingCreated:** När en ny bokning skapas.
- **bookingUpdated:** När en bokning uppdateras.
- **bookingDeleted:** När en bokning tas bort.

Det gör att anslutna klienter kan få information om förändringar utan att behöva uppdatera sidan manuellt.

## Installation och uppstart

### Förutsättningar

För att köra projektet behöver du ha installerat:

- Node.js
- MongoDB
- Redis
- Git

### 1. Klona projektet

Hämta projektet från GitHub:

```bash
git clone DIN_GITHUB_LÄNK
```

Gå sedan in i projektmappen:

```bash
cd Booking-of-rooms-api
```

### 2. Installera paket

```bash
npm install
```

### 3. Konfigurera miljövariabler

Skapa en `.env`-fil i projektets huvudmapp.

Lägg till följande variabler:

```env
PORT=3000
MONGODB_URI=din_mongodb_anslutning
JWT_SECRET=din_hemliga_jwt_nyckel
REDIS_URL=redis://localhost:6379
```

Använd egna värden för databasanslutningen och JWT-nyckeln.

### 4. Starta projektet i utvecklingsläge

```bash
npm run dev
```

### 5. Bygg projektet

```bash
npm run build
```

### 6. Starta projektet

```bash
npm start
```

## Säkerhet och behörigheter

API:et innehåller flera säkerhetsfunktioner för att skydda användare och data.

- **JWT:** Används för att verifiera att användaren är inloggad.
- **bcrypt:** Används för att hasha lösenord innan de sparas i databasen.
- **Rollbaserad behörighet:** Skiljer mellan vanliga användare och administratörer.
- **Autentiseringsmiddleware:** Kontrollerar att användaren har en giltig token.
- **Adminmiddleware:** Kontrollerar att användaren har administratörsbehörighet.
- **Bokningskontroll:** Förhindrar att samma rum bokas under överlappande tider.
- **Miljövariabler:** Känsliga uppgifter som databasanslutning och JWT-hemlighet lagras i `.env`-filen.
