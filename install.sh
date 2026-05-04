#!/bin/bash
# Script de instalación para Colapso en macOS

echo "🎮 Instalando Colapso..."
echo ""

# Verificar si Homebrew está instalado
if ! command -v brew &> /dev/null; then
    echo "❌ Homebrew no está instalado"
    echo "Instala Homebrew desde: https://brew.sh"
    exit 1
fi

# Instalar Node.js si no está presente
if ! command -v node &> /dev/null; then
    echo "📥 Instalando Node.js..."
    brew install node
else
    echo "✅ Node.js ya está instalado: $(node --version)"
fi

# Verificar npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm no está disponible"
    exit 1
fi

echo "✅ npm: $(npm --version)"
echo ""

# Instalar dependencias del proyecto
echo "📦 Instalando dependencias del proyecto..."
npm install

echo ""
echo "✅ ¡Instalación completada!"
echo ""
echo "Para ejecutar el juego:"
echo "  npm start"
echo ""
echo "Luego abre en tu navegador: http://localhost:3000"
