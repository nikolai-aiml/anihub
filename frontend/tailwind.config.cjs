/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
      theme: {
      extend: {
        colors: {
          bg: "#0f1018",
          navigation: "#141520",
          surface: "#1a1b29",
          border: "#2b2d40",
          primary: "#b9a2ff",
          "primary-hover": "#d2c1ff",
          accent: "#f594b1",
          muted: "#a7a9be",
        },
        fontFamily: {
          sans: ["Inter", "system-ui", "sans-serif"],
          display: ["Space Grotesk", "system-ui", "sans-serif"],
        },
        animation: {
          "fade-up": "fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
          "fade-up-slow": "fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) both",
          "float": "float 6s ease-in-out infinite",
          "glow-pulse": "glowPulse 3s ease-in-out infinite",
          "arrow-slide": "arrowSlide 1.5s ease-in-out infinite",
          "gradient-shift": "gradientShift 6s ease infinite",
        },
        keyframes: {
          fadeUp: {
            "0%": { opacity: "0", transform: "translateY(20px)", filter: "blur(12px)" },
            "100%": { opacity: "1", transform: "translateY(0)", filter: "blur(0)" },
          },
          float: {
            "0%, 100%": { transform: "translateY(0)" },
            "50%": { transform: "translateY(-8px)" },
          },
          glowPulse: {
            "0%, 100%": { opacity: "0.5" },
            "50%": { opacity: "1" },
          },
          arrowSlide: {
            "0%, 100%": { transform: "translateX(0)" },
            "50%": { transform: "translateX(4px)" },
          },
          gradientShift: {
            "0%, 100%": { backgroundPosition: "0% 50%" },
            "50%": { backgroundPosition: "100% 50%" },
          },
        },
      },
    },
  plugins: [],
};