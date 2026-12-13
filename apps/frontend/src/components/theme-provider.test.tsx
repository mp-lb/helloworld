import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { ThemeProvider } from "./theme-provider";

it("uses a saved theme before the default", () => {
  localStorage.setItem("theme", "dark");

  try {
    render(<ThemeProvider defaultTheme="light">Content</ThemeProvider>);
    expect(document.documentElement).toHaveClass("dark");
  } finally {
    localStorage.removeItem("theme");
    document.documentElement.classList.remove("dark");
  }
});
