import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { app, dialog } from 'electron';
import pngToIco from 'png-to-ico';

export class ExportManager {
  
  public async exportAssets(base64Image: string) {
    // 1. Ask user for save location
    const { filePath: basePath } = await dialog.showSaveDialog({
      title: 'Export Icon Set',
      defaultPath: path.join(app.getPath('downloads'), 'IconSet'),
      buttonLabel: 'Export',
      properties: ['createDirectory', 'showOverwriteConfirmation']
    });

    if (!basePath) return; // User cancelled

    // 2. Determine Versioned Path
    let version = 1;
    let filePath = `${basePath}_v${version}`;
    while (fs.existsSync(filePath)) {
        version++;
        filePath = `${basePath}_v${version}`;
    }

    // 3. Prepare Buffer
    const buffer = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ""), 'base64');
    
    // 3. Create Directory Structure
    const iosDir = path.join(filePath, 'ios', 'AppIcon.appiconset');
    const androidDir = path.join(filePath, 'android');
    const webDir = path.join(filePath, 'web');
    const windowsDir = path.join(filePath, 'windows');
    
    fs.mkdirSync(iosDir, { recursive: true });
    fs.mkdirSync(androidDir, { recursive: true });
    fs.mkdirSync(webDir, { recursive: true });
    fs.mkdirSync(windowsDir, { recursive: true });

    // 4. Generate iOS Assets
    const iosSizes = [20, 29, 40, 60, 76, 83.5, 1024];
    const scales = [1, 2, 3];
    
    const contentsJson = {
        images: [] as any[],
        info: { version: 1, author: "xcode" }
    };

    for (const size of iosSizes) {
        for (const scale of scales) {
            if (size === 1024 && scale !== 1) continue; // 1024 only needs 1x
            
            const px = size * scale;
            const filename = `Icon-App-${size}x${size}@${scale}x.png`;
            
            await sharp(buffer)
                .resize(Math.floor(px), Math.floor(px))
                .toFile(path.join(iosDir, filename));

            contentsJson.images.push({
                size: `${size}x${size}`,
                idiom: "universal",
                filename: filename,
                scale: `${scale}x`
            });
        }
    }
    
    fs.writeFileSync(path.join(iosDir, 'Contents.json'), JSON.stringify(contentsJson, null, 2));

    // 5. Generate Android Assets (Adaptive)
    const androidSizes: Record<string, number> = {
        'mipmap-mdpi': 48,
        'mipmap-hdpi': 72,
        'mipmap-xhdpi': 96,
        'mipmap-xxhdpi': 144,
        'mipmap-xxxhdpi': 192,
        'playstore': 512
    };

    for (const [folder, size] of Object.entries(androidSizes)) {
        const targetDir = path.join(androidDir, folder);
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir);
        
        await sharp(buffer)
            .resize(size, size)
            .toFile(path.join(targetDir, 'ic_launcher.png'));
    }

    // 6. Generate Web/Favicon
    await sharp(buffer).resize(16, 16).toFile(path.join(webDir, 'favicon-16x16.png'));
    await sharp(buffer).resize(32, 32).toFile(path.join(webDir, 'favicon-32x32.png'));
    await sharp(buffer).resize(192, 192).toFile(path.join(webDir, 'android-chrome-192x192.png'));
    await sharp(buffer).resize(512, 512).toFile(path.join(webDir, 'android-chrome-512x512.png'));

    // 7. Generate Windows Assets (.ico)
    try {
        const icoSizes = [16, 32, 48, 64, 128, 256];
        const pngBuffers = await Promise.all(
            icoSizes.map(size => sharp(buffer).resize(size, size).png().toBuffer())
        );
        
        const icoBuffer = await pngToIco(pngBuffers);
        fs.writeFileSync(path.join(windowsDir, 'icon.ico'), icoBuffer);

        // Windows Store assets
        await sharp(buffer).resize(44, 44).toFile(path.join(windowsDir, 'Square44x44Logo.png'));
        await sharp(buffer).resize(150, 150).toFile(path.join(windowsDir, 'Square150x150Logo.png'));
    } catch (e) {
        console.error("Windows ICO generation failed:", e);
    }

    return filePath;
  }
}
