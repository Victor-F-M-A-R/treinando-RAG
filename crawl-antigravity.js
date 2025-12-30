const { chromium } = require("playwright");
const fs = require("fs");

const START_URL = "https://antigravity.google/docs";
const MAX_PAGES = 50; // pode aumentar depois

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    const visited = new Set();
    const queue = [START_URL];
    let output = "";

    while (queue.length && visited.size < MAX_PAGES) {
        const url = queue.shift();
        if (visited.has(url)) continue;
        visited.add(url);

        console.log("Crawling:", url);
        await page.goto(url, { waitUntil: "networkidle" });

        // Texto visível da página
        const text = await page.evaluate(() => {
            return document.body.innerText;
        });

        output += `\n\n---\nSOURCE: ${url}\n---\n\n${text}\n`;

        // Descobrir links internos
        const links = await page.evaluate(() =>
            Array.from(document.querySelectorAll("a"))
                .map(a => a.href)
                .filter(h => h.startsWith("https://antigravity.google/docs"))
        );

        for (const l of links) {
            if (!visited.has(l)) queue.push(l);
        }
    }

    fs.writeFileSync("antigravity_all.txt", output.trim(), "utf8");
    await browser.close();

    console.log("OK: gerado antigravity_all.txt");
})();
