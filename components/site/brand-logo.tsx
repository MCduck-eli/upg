import Image from "next/image";
import logo from "@/public/brand/logo-light.webp";

/** The official logo for dark backgrounds, from upg.uz. */
export function BrandLogo() {
  return <Image src={logo} alt="UPGRADE" preload unoptimized className="h-14 w-auto md:h-16" />;
}
