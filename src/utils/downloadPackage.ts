export const UNITY_PACKAGE_FILENAME = 'MOLIMO_UI_Kit_Unity65_URP.unitypackage';

export async function downloadUnityPackage(): Promise<void> {
  const response = await fetch(`./${UNITY_PACKAGE_FILENAME}`, {
    credentials: 'same-origin',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const buffer = await response.arrayBuffer();
  const blob = new Blob([buffer], { type: 'application/octet-stream' });
  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = UNITY_PACKAGE_FILENAME;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
  }
}
