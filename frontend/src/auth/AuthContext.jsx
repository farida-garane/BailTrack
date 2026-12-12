import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { api, clearTokens, getAccessToken, setTokens } from "../api/client.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [chargement, setChargement] = useState(true);

  const chargerProfil = useCallback(async () => {
    try {
      const profil = await api.get("/comptes/profil/");
      setUser(profil);
    } catch {
      setUser(null);
      clearTokens();
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    if (getAccessToken()) {
      chargerProfil();
    } else {
      setChargement(false);
    }
  }, [chargerProfil]);

  const login = useCallback(async (identifiant, motDePasse) => {
    const data = await api.post("/comptes/connexion/", {
      email: identifiant,
      password: motDePasse,
    });
    setTokens(data.access, data.refresh);
    await chargerProfil();
    return data;
  }, [chargerProfil]);

  const inscription = useCallback(async (donnees) => {
    return api.post("/comptes/inscription/", donnees);
  }, []);

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  const valeur = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      chargement,
      login,
      inscription,
      logout,
    }),
    [user, chargement, login, inscription, logout]
  );

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}
