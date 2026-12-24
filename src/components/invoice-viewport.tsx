"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function InvoiceViewport({ children }: { children: ReactNode }) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const page = pageRef.current;
    if (!viewport || !page) return;

    const fitA4Page = () => {
      const pageWidth = page.offsetWidth;
      const availableWidth = document.documentElement.clientWidth;
      if (!pageWidth || !availableWidth) return;
      const scale = Math.min(1, availableWidth / pageWidth);
      page.style.transform = `scale(${scale})`;
      viewport.style.height = `${page.offsetHeight * scale}px`;
    };

    const beforePrint = () => {
      page.style.transform = "none";
      viewport.style.height = "auto";
    };
    const afterPrint = () => fitA4Page();

    fitA4Page();
    window.addEventListener("resize", fitA4Page);
    window.addEventListener("orientationchange", fitA4Page);
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    const observer = new ResizeObserver(fitA4Page);
    observer.observe(page);

    return () => {
      window.removeEventListener("resize", fitA4Page);
      window.removeEventListener("orientationchange", fitA4Page);
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={viewportRef} className="invoice-viewport">
      <div ref={pageRef}>{children}</div>
    </div>
  );
}
