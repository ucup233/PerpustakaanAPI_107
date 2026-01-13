// Validasi untuk operasi CRUD buku

const validateBookData = (data) => {
    const errors = [];

    // Validasi ISBN
    if (!data.isbn || typeof data.isbn !== 'string') {
        errors.push('ISBN harus diisi.');
    } else {
        const cleanIsbn = data.isbn.replace(/[-\s]/g, '');
        if (!/^\d+$/.test(cleanIsbn)) {
            errors.push('ISBN hanya boleh berisi angka (tanpa spasi atau tanda baca lainnya).');
        } else if (cleanIsbn.length !== 10 && cleanIsbn.length !== 13) {
            errors.push('ISBN harus berupa 10 atau 13 digit angka.');
        }
    }

    // Validasi Judul
    if (!data.judul || typeof data.judul !== 'string') {
        errors.push('Judul buku harus diisi.');
    } else if (data.judul.trim().length < 3) {
        errors.push('Judul buku minimal 3 karakter.');
    } else if (data.judul.length > 255) {
        errors.push('Judul buku maksimal 255 karakter.');
    }

    // Validasi Penulis
    if (!data.penulis || typeof data.penulis !== 'string') {
        errors.push('Penulis harus diisi.');
    } else if (data.penulis.trim().length < 2) {
        errors.push('Nama penulis minimal 2 karakter.');
    } else if (data.penulis.length > 255) {
        errors.push('Nama penulis maksimal 255 karakter.');
    }

    // Validasi Penerbit
    if (!data.penerbit || typeof data.penerbit !== 'string') {
        errors.push('Penerbit harus diisi.');
    } else if (data.penerbit.trim().length < 2) {
        errors.push('Nama penerbit minimal 2 karakter.');
    } else if (data.penerbit.length > 255) {
        errors.push('Nama penerbit maksimal 255 karakter.');
    }

    // Validasi Tahun Terbit
    if (!data.tahun_terbit) {
        errors.push('Tahun terbit harus diisi.');
    } else {
        const year = parseInt(data.tahun_terbit);
        const currentYear = new Date().getFullYear();
        if (isNaN(year) || year < 1000 || year > currentYear) {
            errors.push(`Tahun terbit harus berupa angka antara 1000 dan ${currentYear}.`);
        }
    }

    // Validasi Kategori
    if (!data.kategori || typeof data.kategori !== 'string') {
        errors.push('Kategori harus diisi.');
    } else if (data.kategori.trim().length < 2) {
        errors.push('Kategori minimal 2 karakter.');
    } else if (data.kategori.length > 100) {
        errors.push('Kategori maksimal 100 karakter.');
    }

    // Validasi Jumlah Halaman
    if (!data.jumlah_halaman) {
        errors.push('Jumlah halaman harus diisi.');
    } else {
        const pages = parseInt(data.jumlah_halaman);
        if (isNaN(pages) || pages < 1) {
            errors.push('Jumlah halaman harus berupa angka positif.');
        }
    }

    // Validasi Bahasa (opsional, default: Indonesia)
    if (data.bahasa && data.bahasa.length > 50) {
        errors.push('Bahasa maksimal 50 karakter.');
    }

    // Validasi Deskripsi (opsional)
    if (data.deskripsi && data.deskripsi.length > 65535) {
        errors.push('Deskripsi terlalu panjang.');
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
};

const validateBookUpdate = (data) => {
    // Sama seperti validateBookData, namun field tidak semua required
    const errors = [];

    // Validasi ISBN jika diisi
    if (data.isbn !== undefined) {
        if (typeof data.isbn !== 'string') {
            errors.push('ISBN harus berupa teks.');
        } else {
            const cleanIsbn = data.isbn.replace(/[-\s]/g, '');
            if (!/^\d+$/.test(cleanIsbn)) {
                errors.push('ISBN hanya boleh berisi angka (tanpa spasi atau tanda baca lainnya).');
            } else if (cleanIsbn.length !== 10 && cleanIsbn.length !== 13) {
                errors.push('ISBN harus berupa 10 atau 13 digit angka.');
            }
        }
    }

    // Validasi Judul jika diisi
    if (data.judul !== undefined) {
        if (typeof data.judul !== 'string' || data.judul.trim().length < 3 || data.judul.length > 255) {
            errors.push('Judul buku harus antara 3-255 karakter.');
        }
    }

    // Validasi Penulis jika diisi
    if (data.penulis !== undefined) {
        if (typeof data.penulis !== 'string' || data.penulis.trim().length < 2 || data.penulis.length > 255) {
            errors.push('Nama penulis harus antara 2-255 karakter.');
        }
    }

    // Validasi Penerbit jika diisi
    if (data.penerbit !== undefined) {
        if (typeof data.penerbit !== 'string' || data.penerbit.trim().length < 2 || data.penerbit.length > 255) {
            errors.push('Nama penerbit harus antara 2-255 karakter.');
        }
    }

    // Validasi Tahun Terbit jika diisi
    if (data.tahun_terbit !== undefined) {
        const year = parseInt(data.tahun_terbit);
        const currentYear = new Date().getFullYear();
        if (isNaN(year) || year < 1000 || year > currentYear) {
            errors.push(`Tahun terbit harus berupa angka antara 1000 dan ${currentYear}.`);
        }
    }

    // Validasi Kategori jika diisi
    if (data.kategori !== undefined) {
        if (typeof data.kategori !== 'string' || data.kategori.trim().length < 2 || data.kategori.length > 100) {
            errors.push('Kategori harus antara 2-100 karakter.');
        }
    }

    // Validasi Jumlah Halaman jika diisi
    if (data.jumlah_halaman !== undefined) {
        const pages = parseInt(data.jumlah_halaman);
        if (isNaN(pages) || pages < 1) {
            errors.push('Jumlah halaman harus berupa angka positif.');
        }
    }

    // Validasi Bahasa jika diisi
    if (data.bahasa !== undefined && data.bahasa.length > 50) {
        errors.push('Bahasa maksimal 50 karakter.');
    }

    // Validasi Deskripsi jika diisi
    if (data.deskripsi !== undefined && data.deskripsi.length > 65535) {
        errors.push('Deskripsi terlalu panjang.');
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
};

module.exports = { validateBookData, validateBookUpdate };
