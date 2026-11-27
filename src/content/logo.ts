export function replaceMainLogo(): void {
  const runtime = (
    globalThis as unknown as {
      browser?: { runtime: { getURL(path: string): string } };
      chrome?: { runtime: { getURL(path: string): string } };
    }
  );
  const getURL = runtime.browser?.runtime.getURL ??
    runtime.chrome?.runtime.getURL;
  if (!getURL) return;

  const logoUrl = getURL("assets/new_logo.png");
  const logoImages = document.querySelectorAll<HTMLImageElement>(
    "a.logo.logo--main img, a.logo--main img"
  );

  for (const image of logoImages) {
    if (image.src === logoUrl) continue;

    image.removeAttribute("srcset");
    image.src = logoUrl;
    image.width = 416;
    image.height = 100;
    image.style.width = "416px";
    image.style.height = "100px";
    image.style.maxHeight = "100px";
    image.style.objectFit = "contain";
  }
}
