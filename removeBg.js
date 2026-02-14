const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();

    const logoPath = path.resolve(__dirname, "logo.png");
    if (!fs.existsSync(logoPath)) {
      console.error("logo.png not found");
      process.exit(1);
    }

    const logoData = fs.readFileSync(logoPath).toString("base64");
    const dataUri = `data:image/png;base64,${logoData}`;

    const newDataUri = await page.evaluate((uri) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.src = uri;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // If pixel is very light (white-ish), make it transparent
            if (r > 240 && g > 240 && b > 240) {
              data[i + 3] = 0;
            }
          }

          ctx.putImageData(imageData, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = (e) => resolve(null);
      });
    }, dataUri);

    if (newDataUri) {
      const base64 = newDataUri.replace(/^data:image\/png;base64,/, "");
      fs.writeFileSync(logoPath, base64, "base64");
      console.log("Successfully removed white background from logo.png");
    } else {
      console.error("Failed to process image in browser context.");
    }

    await browser.close();
  } catch (error) {
    console.error("Error removing background:", error);
  }
})();
