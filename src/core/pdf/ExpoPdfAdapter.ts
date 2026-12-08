import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { IPdfAdapter } from "./PdfService";

const A4_WIDTH_PT = 595;
const A4_HEIGHT_PT = 842;

export class ExpoPdfAdapter implements IPdfAdapter {
  async createPdfFromHtml(html: string, fileName: string): Promise<string> {
    const { uri, base64 } = await Print.printToFileAsync({
      html,
      width: A4_WIDTH_PT,
      height: A4_HEIGHT_PT,
      base64: true,
    });

    const targetFile = new File(Paths.cache, fileName);

    if (!targetFile.parentDirectory.exists) {
      targetFile.parentDirectory.create({ intermediates: true, idempotent: true });
    }
    if (targetFile.exists) {
      targetFile.delete();
    }

    // In Expo Go, expo-print writes to the host's cacheDir/Print/ outside the
    // experience's scoped FileSystem permissions, so moving/reading `uri` throws
    // "Missing 'READ' permission". Writing the returned base64 bytes directly
    // into Paths.cache avoids cross-directory access.
    if (base64) {
      await targetFile.write(base64, { encoding: "base64" });
      return targetFile.uri;
    }

    try {
      const sourceFile = new File(uri);
      sourceFile.move(targetFile);
      return targetFile.uri;
    } catch {
      return uri;
    }
  }

  async sharePdf(uri: string, dialogTitle: string): Promise<boolean> {
    const available = await Sharing.isAvailableAsync();
    if (!available) {
      return false;
    }

    await Sharing.shareAsync(uri, {
      UTI: ".pdf",
      mimeType: "application/pdf",
      dialogTitle,
    });
    return true;
  }
}
