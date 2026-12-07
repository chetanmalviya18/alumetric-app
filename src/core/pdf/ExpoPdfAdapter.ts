// expo-file-system@19 declares "main": "src/index.ts" without shipping src/
// eslint-disable-next-line import/no-unresolved
import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { IPdfAdapter } from "./PdfService";

const A4_WIDTH_PT = 595;
const A4_HEIGHT_PT = 842;

export class ExpoPdfAdapter implements IPdfAdapter {
  async createPdfFromHtml(html: string, fileName: string): Promise<string> {
    const { uri } = await Print.printToFileAsync({
      html,
      width: A4_WIDTH_PT,
      height: A4_HEIGHT_PT,
      base64: false,
    });

    const sourceFile = new File(uri);
    const targetFile = new File(Paths.cache, fileName);

    if (!targetFile.parentDirectory.exists) {
      targetFile.parentDirectory.create({ intermediates: true, idempotent: true });
    }
    if (targetFile.exists) {
      targetFile.delete();
    }

    sourceFile.move(targetFile);
    return targetFile.uri;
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
