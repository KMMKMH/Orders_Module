# Orders Module

This is a simple Orders module project assessment, made with React.js, Node.js and PostgreSQL.

## 8.1 Source Code

The [Orders Module repository](https://github.com/KMMKMH/Orders_Module) all the source code for the module such as the [React frontend](./frontend), the [Node API](./backend/src/app.ts), the [background worker](./backend/src/workers) and the [PostgreSQL schema and migrations](./backend/prisma).

## 8.2 Setup Instructions

Use Node.js with npm and a running PostgreSQL server. The tests were run with Node.js 26. Create an empty PostgreSQL database named `orders_module` and give your local database user permission to create tables in it.

### Configure the environment

- Copy [backend/.env.example](./backend/.env.example) to `backend/.env`;
- Copy [frontend/.env.example](./frontend/.env.example) to `frontend/.env`;
- Replace the placeholders in each file as needed;

### Start the API and the worker

From the repository root, run the following in one terminal: 

```sh
cd backend
npm ci
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

Run the seed command once on a fresh database to create fake development data.

`npm run dev` runs both the API and the worker. To run them seperately, use `npm run dev:api` and `npm run dev:worker` in separate terminals.

### Start the frontend

From the repository root, run the following in another terminal: 

```sh
cd frontend
npm ci
npm run dev
```

- Open [localhost:5173](http://localhost:5173);
- Add items to the cart;
- Enter one of the seeded emails and submit it;
- Select (or not) a coupon;
- Create the order;
- Pay from **Orders**;
- Open **Mail** to see the receipt;

| Customer | Delivery country | Currency | VAT |
| --- | --- | --- | --- |
| `alice@example.com` | United Kingdom | GBP | 20% |
| `ciaran@example.com` | Ireland | EUR | 23% |

## 8.3 - 8.6 High-Level Architecture and Production readiness

![Proposed production High-Level Architecture](./assets/High_Level_Architechture.png)

This image provides the proposed production High-Level Architecture. It includes already implemented core functionalities and adds to them to make them more secure, human friendly and actually connected to the real world. The core functionalities implemented:
- **The frontend (Vite and React)**: the frontend cover interactions with a cart through adding/removing products, creating/cancelling/Paying/Refunding orders, Requesting an recipt resend by mail as well as viewing the available products, the cart and the orders through the main pages and viewing the mails through a mocked mail page.
- **The backend (Express and Node)**: interactions with the backend were made through no authentication, so routes currently include emails and ids in the request parameters. The backend run business logic such as CRUD operations (only needed ones) on the database. The backend also mocks the Payment and Mail service as unrelated to core business logic. For example, once a payment is done, it cannot be rolled back in an atomic transaction, but the backend handles this situation by returning an already paid error.
- **The database (PostgreSQL)**: core business database interactions such as payments and order creatios were made as atomic and isolated. This made sure that for example once an order is created, everything related is also created and linked or the order is not even created. Isolation also prevents race conditions for when multiple customers try to order the last units of a product.
- **The worker (Node)**: the worker was made as a node process which runs tasks and sleeps for 5 seconds between tasks. It assures orders expire after 10 minutes and sends receipt mails to customers after the backend schedules the job in the database.

The module was made to be simple and uncomplex, meaning functionality and core business logic were the main drivers of this implementation.

As for production readiness, I would make sure these are implemented:

- **Calculations**: the backend relies on the frontend for price calcualtions and backordered quantities. In production, these should be calculated again on the backend using the product and customer data.
- **Authentication**: the module should be linked to an authentication interface or a project that includes authentication. This insures security and reduces data leakage by a big margin (including the emails and ids leakage through request params and unauthorized access). The token should expire every now and then so stolen tokens cannot be used against the module.
- **Session**: a session can handle auth token expiration and communication between the frontend and the backend, which ensures the communication is controlled and secure. The session should also expire after inactive time to prevent unauthorized access from an already open session.
- **Services**: the module currently mocks the services in the diagram. For production, the module should interact with an actual payment service whith an idempotency key such as a bank and an actual mailing service or agent.
- **Multiple Workers**: currently, the module has one worker which sleeps for 5 seconds between tasks. For production, multiple concurrent atomic workers would be better and faster to insure all customers are satisfied.
- **Friendly and specific errors**: currently the backend return a bit vague errors. While the backend server logs the errors, a frontend developer/user cannot find out the specific issue behind the error. They can only know if it is a frontend error, or a small subset of backend errors. These are helpful, but only to the simple intent of this implementation.
- **Friendly UX/UI**: as stated before, this module was made to be simple and uncomplex. While UX and UI was worked on, functionality was the core idea. This includes pagination, reduced layout shiting, better design, etc...
- **Feature and E2E tests**: This module only includes unit tests for core business logic. As the module grows or when it is connected to a project for production, feature/integration and E2E tests will need to be made so that new features and additions can be tested correctly, and to insure that other core features did not breack on newer implementations.

## 8.4 Technical Decisions and Assumptions

I kept the module simple by using one API, one worker and one database. The main decisions I made were the following:

- **React and Vite**: I used Vite with react for an implementation close to Next.js's. also React Context was used to keep the cart available when moving between pages but only the customer's email was saved in the local storage, so refreshing the page clears the cart.
- **Node.js and Express**: the use of Express as the framework of the API was for an easier, fatser and better overall implementation. That also includes express validation.
- **PostgreSQL and Prisma**: Prisma ORM is cleaner, more secure than raw SQL and provides typed queries. PostgreSQL also provided atomic transactions by using a serializable transaction. Up to 3 retries are allowed in case of a transaction conflict.
- **Worker**: I used the database to keep track of unpaid orders and pending mails which alowed the worker to pick up where it left off if it stops and runs again. Also, order expiration and mail delivery were made to run independently of each other.

As for the business logic, the following assumptions were made:

- **Coupons**: a customer can use one coupon per order, which the module reserves when the order is created and returns it if the order expires or the customer cancels it. The coupon is used once the order is paid, even if the customer later requests a refund.
- **Stock and backorders**: if a customer orders 3 units and only 2 are in stock, 2 are reserved and the third is only allowed if the product accepts backorders. On cancellation, expiration or a full refund, the moduler returns only the 2 units it took from stock, assuming that the customer requests a refund without ever receiving the order.
- **Cancellation and expiration**: a cancelled order is deleted and its items while expired orders are keept  so customers can still see them in their order history as reference.

## 8.5 Automated tests

Run `npm test` in each directory after setup. The suites use mocked database and network calls. These tests where made to cover unit tests.

## 8.7 AI-assisted development

To let you know more about my skills, I decided to avoid AI-assisted development as much as possible except in researching TAX issues, refund policies and other business policies.