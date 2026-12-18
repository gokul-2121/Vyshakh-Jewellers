import type { MetalRateProvider } from "../types";
import { PonnInProvider } from "./ponn";
import { AkgsmaProvider } from "./akgsma";
import { IbjaProvider } from "./ibja";

export function getRateProvider(code: string): MetalRateProvider | null {
  switch (code) {
    case "ponn_in":
      return new PonnInProvider();
    case "akgsma_feed":
      return new AkgsmaProvider();
    case "ibja_licensed":
      return new IbjaProvider();
    default:
      return null;
  }
}
