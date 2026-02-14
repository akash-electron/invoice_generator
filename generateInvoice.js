const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const handlebars = require("handlebars");

// 1. Define the Data
const invoiceData = {
  companyName: "GULBHAHAR",
  companyGst: "22AAAAA0000A1Z5",
  companyEmail: "support@gulbhahar.com",
  companyPhone: "+91 98765 43210", // Placeholder number
  companyWebsite: "www.gulbhahar.com",
  paymentMode: "Credit Card", // or UPI, Net Banking
  logoPath: "", // Will be populated dynamically
  invoiceNumber: "INV-2024-001",
  date: new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }),
  time: new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }),
  customerName: "Alex Johnson",
  customerEmail: "alex.johnson@example.com",
  billingAddress: {
    line1: "123 Fashion Avenue",
    line2: "Apt 4B",
    city: "New York",
    state: "NY",
    zip: "10001",
    country: "USA",
  },
  shippingAddress: {
    line1: "123 Fashion Avenue",
    line2: "Apt 4B",
    city: "New York",
    state: "NY",
    zip: "10001",
    country: "USA",
  },
  paymentStatus: "Paid",
  products: [
    {
      name: "Royal Velvet Jutti",
      quantity: 1,
      price: "1,500.00",
      total: "1,500.00",
      color: "Maroon",
      size: "US 8",
    },
    {
      name: "Golden Embroidered Mojari",
      quantity: 1,
      price: "2,200.00",
      total: "2,200.00",
      color: "Gold",
      size: "US 9",
    },
  ],
  subtotal: "3,700.00",
  totalAmount: "3,700.00",
};

async function generateInvoice() {
  try {
    console.log("Starting PDF generation...");

    // Load Logo if exists
    const logoPath = path.resolve(__dirname, "logo.webp");
    if (fs.existsSync(logoPath)) {
      const logoData = fs.readFileSync(logoPath).toString("base64");
      invoiceData.logoPath = `data:image/png;base64,${logoData}`;
    }

    // 2. Read the HTML Template
    const templatePath = path.resolve(__dirname, "invoice-template.html");
    if (!fs.existsSync(templatePath)) {
      console.error("Template file not found at " + templatePath);
      return;
    }
    const templateHtml = fs.readFileSync(templatePath, "utf8");

    // 3. Compile Template with Handlebars
    const template = handlebars.compile(templateHtml);
    const finalHtml = template(invoiceData);

    // 4. Launch Puppeteer
    const browser = await puppeteer.launch({
      headless: "new",
    });
    const page = await browser.newPage();

    // 5. Set Content
    await page.setContent(finalHtml, {
      waitUntil: "networkidle0",
    });

    // 6. Generate PDF
    const pdfPath = path.resolve(__dirname, "invoice.pdf");
    await page.pdf({
      path: pdfPath,
      format: "A4",
      printBackground: true,
      margin: {
        top: "0px",
        right: "0px",
        bottom: "0px",
        left: "0px",
      },
    });

    await browser.close();
    console.log(`Invoice PDF generated successfully at: ${pdfPath}`);
  } catch (error) {
    console.error("Error generating invoice:", error);
  }
}

generateInvoice();
