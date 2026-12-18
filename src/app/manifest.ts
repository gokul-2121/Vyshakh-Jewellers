import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vyshakh Jewellers — Thiruvalla",
    short_name: "Vyshakh",
    description:
      "Traditional & contemporary 22K gold, silver, bridal jewellery, and in-house craftsmanship in Thiruvalla, Kerala.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8EF",
    theme_color: "#650D16",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
