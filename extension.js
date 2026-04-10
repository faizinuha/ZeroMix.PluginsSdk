const vscode = require('vscode');
const RPC = require('discord-rpc');

let client;
const clientId = '1227568140411830292'; // ID Aplikasi AntiGrafity (Bisa Kakak ganti nanti)

function activate(context) {
    console.log('AntiGrafity Discord RPC Aktif!');

    function updatePresence() {
        if (!client) return;

        const editor = vscode.window.activeTextEditor;
        const fileName = editor ? editor.document.fileName.split(/[\\/]/).pop() : 'Lagi nyantai...';
        const projectName = vscode.workspace.name || 'Folder Biasa';

        client.setActivity({
            details: `📜 Moding: ${fileName}`,
            state: `📂 Project: ${projectName}`,
            startTimestamp: context.globalState.get('startTime') || Date.now(),
            largeImageKey: 'logo_large',
            largeImageText: 'AntiGrafity Discord RPC',
            smallImageKey: 'vscode_icon',
            smallImageText: 'Visual Studio Code',
            instance: false,
        }).catch(err => console.error('Gagal update status:', err));
    }

    function initRPC() {
        client = new RPC.Client({ transport: 'ipc' });

        client.on('ready', () => {
            console.log('Terhubung ke Discord!');
            if (!context.globalState.get('startTime')) {
                context.globalState.update('startTime', Date.now());
            }
            updatePresence();
        });

        client.login({ clientId }).catch(err => {
            console.error('Koneksi Discord Gagal (Pastikan Discord Desktop Buka):', err);
        });
    }

    initRPC();

    // Update status tiap kali pindah file
    vscode.window.onDidChangeActiveTextEditor(() => updatePresence());
    
    // Update rutin tiap 15 detik
    const interval = setInterval(() => updatePresence(), 15000);

    context.subscriptions.push({
        dispose: () => {
            clearInterval(interval);
            if (client) client.destroy();
        }
    });
}

function deactivate() {
    if (client) client.destroy();
}

module.exports = {
    activate,
    deactivate
};
