# Kottravai 🌿
### Sustainable Corporate Gifting, Made Smarter.

<p align="center">
  <strong>Discover. Customize. Gift Sustainably.</strong>
</p>

Kottravai is an AI-powered sustainable corporate gifting platform designed to help businesses discover eco-friendly products, create personalized gift hampers, generate quotations, and manage bulk corporate gifting orders through a unified platform.

Our goal is to make corporate gifting more sustainable, personalized, and efficient by connecting businesses with meaningful products while simplifying the entire gifting process.

---

## 🌱 About the Project

Traditional corporate gifting often involves time-consuming product selection, manual quotation preparation, and complex bulk-order coordination.

Kottravai addresses these challenges through an integrated digital platform that combines AI-powered recommendations, customizable gift hampers, automated quotation generation, and centralized order management.

The platform is designed for businesses, HR teams, procurement departments, event organizers, and corporate gifting professionals.

## ✨ Key Features

### 1. AI-Powered Gift Recommendations
- Recommends suitable sustainable products based on customer requirements.
- Considers budget, occasion, product category, quantity, and preferences.
- Helps businesses discover relevant gifting options efficiently.

### 2. Custom Hamper Builder
- Create personalized gift hampers.
- Combine multiple products into a single hamper.
- View estimated pricing based on selected products and quantities.

### 3. Automated Quotation Generation
- Generate quotations based on selected products and quantities.
- Calculate pricing using trusted product catalogue data.
- Validate stock availability and minimum order quantities.
- Prevent unauthorized client-side price modifications.

### 4. Corporate Bulk Order Management
- Submit and manage bulk gifting orders.
- Track order progress.
- Access order information through the customer dashboard.

### 5. Customer Dashboard
- Manage customer profiles.
- View quotations and orders.
- Access saved hampers.
- Track bulk order progress.

### 6. Administrator Dashboard
- Manage product catalogue.
- Review and approve quotations.
- Update bulk order statuses.
- Manage customer enquiries.

### 7. Authentication and Access Control
- Customer registration and login.
- Email verification and password reset.
- Google Sign-In.
- Protected customer and administrator dashboards.
- Role-based access restrictions.

 ### 8. Responsive Mobile & Desktop Experience
- Adaptive navigation header and layout optimized for mobile, tablet, and desktop viewports.
- Seamless product discovery, hamper building, and dashboard access across all screen sizes.
- Consistent spacing, typography, and touch-friendly controls on mobile devices.

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Firebase Cloud Firestore |
| Authentication | Firebase Authentication |
| AI | AI-powered recommendation engine |
| API Communication | REST APIs |
| Version Control | Git and GitHub |
| Deployment | Render (planned) |

---

## 🏗️ System Architecture

```text
             CUSTOMERS / ADMIN
                     |
                     v
             KOTTRAVAI WEBSITE
              React + TypeScript
                     |
                     v
              EXPRESS BACKEND
                 Node.js
                     |
          +----------+----------+
          |          |          |
          v          v          v
       AI Engine   Quotation   Order
       Recommend   Service    Management
          |          |          |
          +----------+----------+
                     |
                     v
              FIREBASE PLATFORM
                     |
          +----------+----------+
          |                     |
          v                     v
     Authentication        Cloud Firestore
```

---

## 🔐 Security

Kottravai incorporates multiple security measures to protect customer information and business operations.

- Firebase Authentication for user identity management.
- Protected routes for customer and administrator access.
- Customer data isolation using authenticated user ownership.
- Server-side Firebase ID token verification.
- Email verification checks.
- Server-authoritative quotation and hamper pricing.
- Product stock and minimum order quantity validation.
- Firestore Security Rules for database access control.

**Administrator authorization:** The current implementation uses a verified, approved administrator email. Firebase custom claims can be introduced when the project has the required trusted Admin SDK permissions.

---

## 📂 Project Modules

| Module | Description |
|---|---|
| Homepage | Platform introduction and product discovery |
| Product Discovery | Browse sustainable gifting products |
| Product Details | View individual product information |
| AI Recommendations | Personalized gifting suggestions |
| Hamper Builder | Create customized gift hampers |
| Quotations | Generate and manage quotations |
| Bulk Orders | Submit and track corporate orders |
| Customer Dashboard | Manage customer activities |
| Admin Dashboard | Manage products, orders and enquiries |
| About & Sustainability | Learn about the platform and its mission |
| Contact | Submit enquiries and contact requests |

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

- Node.js
- npm
- Git
- Firebase project

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd kottravai
```

### 2. Install Dependencies

```bash
npm install
```

If your frontend and backend are maintained in separate directories, install dependencies inside each directory using its respective package.json.

### 3. Configure Environment Variables

Create a `.env` file based on the project's `.env.example`.

Add the required Firebase configuration and backend environment variables.

```env
# Firebase configuration
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=

# Backend configuration
PORT=
```

Use the actual variable names required by your application. Keep private credentials and secrets out of GitHub.

### 4. Run the Application

Use the development scripts defined in the frontend and backend package.json files.

For a typical Vite frontend:

```bash
npm run dev
```

Start the Express backend using its configured development script.

---

## ☁️ Deployment

Kottravai is intended to be deployed using cloud hosting services.

The planned deployment architecture is:

- **Frontend:** Render Static Site
- **Backend:** Render Web Service
- **Authentication:** Firebase Authentication
- **Database:** Firebase Cloud Firestore

Deployment requires configuring environment variables, backend API URLs, CORS settings, and Firebase authorized domains.

---

## 🌍 Our Vision

We believe corporate gifting should create meaningful experiences while encouraging responsible consumption.

Kottravai aims to simplify sustainable gifting by making eco-conscious product discovery, personalization, and bulk-order management accessible to businesses.

**Gift with Purpose. Choose Sustainability.**

---

## 🔮 Future Enhancements

- More advanced AI-based gifting recommendations.
- Enhanced sustainability insights.
- Improved supplier and product management.
- Advanced quotation and order analytics.
- Expanded corporate gifting customization.
- Production-ready deployment and scalability improvements.

---

## 👨‍💻 Author

**SANJIT SR**

Computer Science and Engineering  
Sri Eshwar College of Engineering, Coimbatore

**GitHub:** [@sanjitsr2025cse-code](https://github.com/sanjitsr2025cse-code)

---

*Built with passion for sustainable innovation and smarter corporate gifting.*

## 📄 License

Choose and add an appropriate open-source license before publishing the project for reuse.

---

<p align="center">
  <strong>Kottravai 🌿</strong><br>
  Sustainable Gifting. Smarter Business.
</p>
