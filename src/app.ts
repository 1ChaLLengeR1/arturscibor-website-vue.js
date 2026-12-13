// Centralna konfiguracja aplikacji. Zastępuje .env / import.meta.env —
// URL backendu jest wpisany na stałe, bez dotenv i bez zmiennych VITE_*.
export const url_backend: string = "https://server.arturscibor.pl";

// Konto demo jest publiczne z założenia: tylko podgląd, backend odrzuca każdy zapis.
// Dzięki temu przycisk „Wejdź jako gość" loguje bez wpisywania danych.
export const demo_login: string = "guest";
export const demo_password: string = "guest";
