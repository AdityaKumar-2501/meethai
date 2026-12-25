import { revalidatePath } from "next/cache";

export function revalidateStorefront() {
  revalidatePath("/", "layout");
  revalidatePath("/shop");
  revalidatePath("/about");
  revalidatePath("/bag");
  revalidatePath("/checkout");
}
