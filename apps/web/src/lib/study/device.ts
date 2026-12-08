let deviceId: string | undefined;
export function studyDeviceId() {
  return (deviceId ??= crypto.randomUUID());
}
