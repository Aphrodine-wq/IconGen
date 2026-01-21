const fs = require('fs');
const path = require('path');
const https = require('https');

const DEST_PATH = path.join(__dirname, 'test_download.onnx');

const MODELS = [
    { name: 'Rembg (U2Net)', url: 'https://huggingface.co/Xenova/rembg-u2net/resolve/main/onnx/model.onnx' },
    { name: 'ResNet-50', url: 'https://huggingface.co/Xenova/resnet-50/resolve/main/onnx/model.onnx' },
    { name: 'NudeNet (Safety)', url: 'https://huggingface.co/Xenova/nudenet-detector/resolve/main/onnx/model.onnx' },
    { name: 'Vit-GPT2 (Captioning)', url: 'https://huggingface.co/Xenova/vit-gpt2-image-captioning/resolve/main/onnx/encoder_model.onnx' },
];

async function testAll() {
    for (const model of MODELS) {
        console.log(`\n[TEST] Testing ${model.name}...`);
        const success = await testDownload(model.url);
        if (success) {
            console.log(`[PASS] ${model.name} verified.`);
        } else {
            console.error(`[FAIL] ${model.name} failed.`);
        }
    }
    // Clean up
    if (fs.existsSync(DEST_PATH)) fs.unlinkSync(DEST_PATH);
}

function testDownload(url) {
    return new Promise((resolve) => {
        const file = fs.createWriteStream(DEST_PATH);
        const request = https.get(url, function (response) {
            // Handle Redirects
            if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                console.log(`  -> Redirect to ${response.headers.location.substring(0, 50)}...`);
                // Simple redirect follow (one level)
                https.get(response.headers.location, (newRes) => {
                    console.log(`  -> Status: ${newRes.statusCode}`);
                    newRes.destroy(); // Don't download body
                    resolve(newRes.statusCode === 200);
                }).on('error', () => {
                    resolve(false);
                });
                return;
            }

            console.log(`  -> Status: ${response.statusCode}`);
            response.destroy(); // Don't download body
            resolve(response.statusCode === 200);
        }).on('error', function (err) {
            console.error(`  -> Network error: ${err.message}`);
            resolve(false);
        });
    });
}

// Start
testAll();
