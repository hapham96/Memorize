import { DeviceInfo } from "@/lib/device";
import { patchAsync } from "./client";

/** Tells the backend which device this account was just seen on. */
export async function reportDevice(info: DeviceInfo): Promise<void> {
  await patchAsync("/users/device", info, { auth: true });
}
