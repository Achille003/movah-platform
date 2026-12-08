"use client";
import { useEffect } from "react";
import { track, type ClientEventType } from "@/lib/track";

/** Enregistre l'ouverture d'une page constructeur / modèle (une fois par affichage). */
export default function TrackView({ type, maker, product }: { type: ClientEventType; maker?: string; product?: string }) {
  useEffect(() => {
    track(type, { maker, product });
  }, [type, maker, product]);
  return null;
}
