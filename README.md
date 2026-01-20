# InvoiceGenex

A modern, user-friendly invoice generation and management platform built to streamline your billing process. Create professional invoices, manage clients, track payment status, and export documents with ease.

## 🌟 Features

- **Invoice Creation** - Quickly create professional invoices with customizable templates
- **Invoice Management** - View, edit, update, and delete invoices with an intuitive dashboard
- **Client Management** - Maintain a database of your clients for quick invoice generation
- **Payment Tracking** - Monitor invoice status (Paid, Unpaid, Overdue)
- **PDF Export** - Download invoices as PDF or print directly
- **Search & Filter** - Find invoices by number, client name, or payment status
- **Responsive Design** - Seamlessly works on desktop, tablet, and mobile devices
- **Professional Templates** - Pre-designed invoice templates with customization options
- **Quick Item Addition** - Add multiple line items with automatic tax calculations
- **User Dashboard** - Central hub for all your invoicing operations

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/invoicegenex.git
   cd invoicegenex
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Create environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update the `.env.local` file with your configuration:
   ```
   NEXT_PUBLIC_API_URL=your_api_url
   DATABASE_URL=your_database_url
   NEXTAUTH_SECRET=your_secret_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:3000`

## 💻 Tech Stack

- **Frontend**: React.js, Next.js 15
- **Styling**: Tailwind CSS
- **Database**: MongoDB (or your chosen database)
- **Authentication**: NextAuth.js / JWT
- **Backend**: Node.js + Express.js
- **PDF Generation**: jsPDF or similar library
- **Hosting**: Vercel (current deployment)

## 📁 Project Structure

```
invoicegenex/
├── app/
│   ├── api/                 # API routes
│   ├── auth/                # Authentication pages
│   ├── dashboard/           # Dashboard pages
│   ├── invoices/            # Invoice management pages
│   └── page.tsx             # Home page
├── components/              # Reusable React components
├── lib/                     # Utility functions
├── styles/                  # CSS files
├── public/                  # Static assets
├── .env.local              # Environment variables
└── package.json            # Project dependencies
```

## 📋 Usage

### Creating an Invoice

1. Log in to your account
2. Navigate to **Create Invoice**
3. Enter client details
4. Add line items with descriptions, quantities, and prices
5. Review the invoice preview
6. Click **Generate** to create the invoice

### Managing Invoices

1. Go to **All Invoices**
2. View all your invoices in a table format
3. Use filters to search by invoice number, client name, or status
4. Click on an invoice to view/edit details
5. Update payment status or delete as needed

### Exporting Invoices

- **Download PDF**: Click the download icon to save the invoice as PDF
- **Print**: Use the print function to print directly from your browser
- **Email**: Send the invoice to clients via email (if enabled)

## 🔐 Security Features

- Secure user authentication with JWT tokens
- Password encryption
- Protected API endpoints
- CORS configuration for safe API access
- Input validation and sanitization

## 🎨 Customization

### Branding
- Add your company logo
- Set custom colors and fonts
- Customize invoice header and footer
- Add payment terms and notes

### Invoice Details
- Auto-calculate totals
- Apply discounts (percentage or fixed amount)
- Add tax rates
- Include payment methods

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop computers (1920px and above)
- Tablets (768px to 1024px)
- Mobile devices (320px to 767px)

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Invoices
- `GET /api/invoices` - Get all invoices
- `POST /api/invoices` - Create new invoice
- `GET /api/invoices/:id` - Get invoice by ID
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

### Clients
- `GET /api/clients` - Get all clients
- `POST /api/clients` - Create new client
- `GET /api/clients/:id` - Get client by ID

## 🐛 Known Issues

- Report any bugs by creating an issue on GitHub
- Check existing issues before submitting duplicates

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Email: support@invoicegenex.com
- Visit: [invoicegenex.vercel.app](https://invoicegenex.vercel.app)

## 🚀 Deployment

### Deploy on Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

```bash
npm i -g vercel
vercel
```

Follow the prompts to connect your GitHub repository and deploy.

### Deploy on Other Platforms

Refer to the deployment documentation for your chosen platform:
- [Netlify](https://netlify.com)
- [GitHub Pages](https://pages.github.com)
- [AWS](https://aws.amazon.com)

## 📊 Future Enhancements

- [ ] AI-powered invoice generation from text descriptions
- [ ] Recurring invoice templates
- [ ] Multi-currency support
- [ ] Invoice analytics and insights dashboard
- [ ] Payment gateway integration (Stripe, PayPal)
- [ ] Invoice reminders and notifications
- [ ] Mobile app (iOS & Android)
- [ ] Team collaboration features
- [ ] Advanced reporting capabilities
- [ ] GST and tax compliance tools

## 🙏 Acknowledgments

- Thanks to all contributors and testers
- Built with modern web technologies
- Inspired by professional invoicing solutions

## 📈 Version History

### v1.0.0 (Current)
- Initial release
- Core invoicing features
- User authentication
- PDF export functionality

---

**Last Updated**: January 2026

**Maintainer**: InvoiceGenex Team

⭐ If you find this project helpful, please consider giving it a star!
