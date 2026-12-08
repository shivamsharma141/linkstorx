/*
 * Website ke saare fonts sirf yahan define hote hain.
 * next/font build ke time font download karke tumhare apne domain se serve karta hai,
 * isliye user ke browser se Google par koi request nahi jaati.
 * preload sirf logo (Chewy) aur body font (Inter) par, baaki tab load hote hain jab page use kare.
 */
import {
  Chewy,
  Poppins,
  Inter,
  Geist,
  Bricolage_Grotesque,
  Playfair_Display,
  JetBrains_Mono,
} from "next/font/google";

const chewy = Chewy({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-chewy" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-poppins",
  preload: false,
});
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist-sans", preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", variable: "--font-bricolage", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", variable: "--font-playfair", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: "500", display: "swap", variable: "--font-jetbrains", preload: false });

export const fontVariables = [chewy, poppins, inter, geist, bricolage, playfair, jetbrains]
  .map((font) => font.variable)
  .join(" ");
