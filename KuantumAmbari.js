//  ÖZEL HATA SINIFI


class KuantumCokusuException extends Error {
    constructor(id) {
        super(`Kuantum çöküşü! Patlayan nesne ID: ${id}`);
        this.name = 'KuantumCokusuException';
        this.patlayanId = id;
    }
}


//  SOYUT SINIF (BASE CLASS)


class KuantumNesnesi {
    constructor(ID, stabilite, tehlikeSeviyesi) {
        if (this.constructor === KuantumNesnesi) {
            throw new Error("KuantumNesnesi soyut sınıftır ve doğrudan oluşturulamaz.");
        }

        this.ID = ID;
        this._stabilite = 0;
        this.setStabilite(stabilite);
        this.tehlikeSeviyesi = tehlikeSeviyesi;
    }

    get stabilite() {
        return this._stabilite;
    }

    setStabilite(s) {
        if (s < 0 || s > 100) {
            throw new Error("Stabilite 0-100 aralığında olmalıdır.");
        }
        this._stabilite = s;
    }

    decreaseStability(amount) {
        this._stabilite -= amount;
        if (this._stabilite <= 0) {
            this._stabilite = 0;
            throw new KuantumCokusuException(this.ID);
        }
    }

    increaseStability(amount) {
        this._stabilite = Math.min(100, this._stabilite + amount);
    }

    DurumBilgisi() {
        return `${this.ID} - Stabilite: ${this.stabilite}% - TehlikeSeviyesi: ${this.tehlikeSeviyesi}`;
    }

    // Soyut metot
    AnalizEt() {
        throw new Error("AnalizEt() alt sınıfta tanımlanmalı.");
    }
}

//  SOMUT SINIFLAR


class VeriPaketi extends KuantumNesnesi {
    AnalizEt() {
        this.decreaseStability(5);
        console.log("Veri içeriği okundu.");
    }
}

class KaranlikMadde extends KuantumNesnesi {
    AnalizEt() {
        this.decreaseStability(15);
        console.log("Karanlık madde analizi tamamlandı.");
    }

    AcilDurumSogutmasi() {
        this.increaseStability(50);
        console.log("Karanlık madde soğutuldu.");
    }
}

class AntiMadde extends KuantumNesnesi {
    AnalizEt() {
        console.log("Evrenin dokusu titriyor...");
        this.decreaseStability(25);
    }

    AcilDurumSogutmasi() {
        this.increaseStability(50);
        console.log("Anti madde soğutuldu.");
    }
}


//  MENÜ SİSTEMİ (Node.js)


const readline = require("readline");
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let envanter = [];
let idCounter = 1;

function RastgeleNesne() {
    const stabilite = Math.floor(Math.random() * 61) + 40; // 40-100
    const t = Math.floor(Math.random() * 3);
    const ID = "N" + (idCounter++);

    if (t === 0) {
        console.log(`Oluşturuldu: VeriPaketi (${ID})`);
        return new VeriPaketi(ID, stabilite, 1);
    } else if (t === 1) {
        console.log(`Oluşturuldu: KaranlikMadde (${ID})`);
        return new KaranlikMadde(ID, stabilite, 7);
    } else {
        console.log(`Oluşturuldu: AntiMadde (${ID})`);
        return new AntiMadde(ID, stabilite, 10);
    }
}

function menu() {
    console.log(`
===== KUANTUM AMBARI =====
1) Yeni Nesne Ekle
2) Envanteri Göster
3) Nesne Analiz Et
4) Acil Soğutma
5) Çıkış
`);

    rl.question("Seçim: ", (secim) => {
        switch (secim) {

            case "1":
                envanter.push(RastgeleNesne());
                menu();
                break;

            case "2":
                if (envanter.length === 0) console.log("Envanter boş.");
                else envanter.forEach(e => console.log(e.DurumBilgisi()));
                menu();
                break;

            case "3":
                rl.question("Analiz edilecek ID: ", id => {
                    const nesne = envanter.find(x => x.ID === id);
                    if (!nesne) {
                        console.log("ID bulunamadı.");
                        return menu();
                    }
                    try {
                        nesne.AnalizEt();
                        console.log("Yeni durum:", nesne.DurumBilgisi());
                    } catch (ex) {
                        if (ex instanceof KuantumCokusuException) {
                            console.log("\n!!! SİSTEM ÇÖKTÜ !!!");
                            console.log("Patlayan nesne:", ex.patlayanId);
                            rl.close();
                            process.exit();
                        } else {
                            console.log("Hata:", ex.message);
                        }
                    }
                    menu();
                });
                break;

            case "4":
                rl.question("Soğutulacak ID: ", id => {
                    const nesne = envanter.find(x => x.ID === id);
                    if (!nesne) {
                        console.log("ID bulunamadı.");
                        return menu();
                    }

                    if (typeof nesne.AcilDurumSogutmasi === "function") {
                        nesne.AcilDurumSogutmasi();
                        console.log("Yeni durum:", nesne.DurumBilgisi());
                    } else {
                        console.log("Bu nesne kritik değildir. Soğutma yapılamaz!");
                    }
                    menu();
                });
                break;

            case "5":
                console.log("Çıkış yapılıyor...");
                rl.close();
                break;

            default:
                console.log("Geçersiz seçim.");
                menu();
        }
    });
}

menu();
