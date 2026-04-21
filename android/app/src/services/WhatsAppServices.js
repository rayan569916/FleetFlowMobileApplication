import { Linking } from "react-native";


export const openWhatsAppChat = async (message = "",number="") => {
  try {
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    await Linking.openURL(url);
  } catch (error) {
    console.error("Error opening WhatsApp:", error);
  }
};
