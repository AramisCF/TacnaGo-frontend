
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, Compass,
  Mail,
  LockKeyhole,
  UserRound,
  ArrowRight,
} from "lucide-react";

import {dataMode} from "../services/apiClient";
import * as authService from "../services/authService";

function Login({ onLogin, expired }) {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [visible,setVisible] = useState(false);
  const isRegister = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      let user;

      if (isRegister) {
        user = await authService.register(name, email, password);
      } else {
        user = await authService.login(email, password);
      }

      onLogin(user);
      navigate(user.role === "admin" ? "/admin" : "/", { replace: true });
    } catch (err) {
      setError(err.message || "Ocurrió un error. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  function changeMode() {
    setPassword(""); setVisible(false);
    setMode(isRegister ? "login" : "register");
    setError("");
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-visual__brand">
          <span className="brand-mark">
            <Compass size={28} />
          </span>
          <span>
            Tacna <strong>GO</strong>
          </span>
        </div>

        <div className="login-visual__message">
          <p className="eyebrow">GUÍA DE TACNA · PERÚ</p>
          <h1>Descubre Tacna a tu manera.</h1>
          <p>
            Explora rutas, encuentra nuevos destinos y comparte
            tus recorridos con la comunidad.
          </p>
        </div>

        <div className="login-visual__decoration">
          <Compass size={180} strokeWidth={0.6} />
        </div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={handleSubmit}>
          <div className="login-card__heading">
            <span className="login-card__icon">
              <UserRound size={23} />
            </span>

            <h2>
              {isRegister ? "Crea tu cuenta" : "Bienvenido a Tacna GO"}
            </h2>

            <p>
              {isRegister
                ? (dataMode==="mock"?"Crea un perfil de prueba con datos ficticios.":"Crea tu cuenta para compartir recorridos.")
                : "Ingresa para comenzar tu próximo recorrido."}
            </p>
          </div>

          {isRegister && (
            <label className="form-field">
              <span>Nombre completo</span>
              <div className="input-wrap">
                <UserRound size={18} />
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </label>
          )}

          <label className="form-field">
            <span>Correo electrónico</span>
            <div className="input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="form-field">
            <span>Contraseña</span>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input
                type={visible ? "text" : "password"}
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                minLength={6}
                required
              />
            </div>
          </label>

          <button className="plain-action" type="button" onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={15}/>:<Eye size={15}/>} {visible?"Ocultar":"Mostrar"} contraseña</button>
          {expired && <p role="status">Tu sesión ha vencido. Vuelve a ingresar.</p>}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button
            className="primary-button login-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Procesando..."
              : isRegister
                ? "Crear cuenta"
                : "Iniciar sesión"}

            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="login-switch">
            {isRegister ? "¿Ya tienes una cuenta?" : "¿Eres nuevo en Tacna GO?"}{" "}
            <button type="button" onClick={changeMode}>
              {isRegister ? "Inicia sesión" : "Regístrate"}
            </button>
          </p>

          {!isRegister && dataMode==="mock" && (
            <details className="demo-accounts"><summary>Usar una cuenta de demostración</summary><div className="actions">{[["Aramis","demo@tacnago.pe","123456"],["Administración","admin123@tacnago.pe","654321"]].map(([role,address,code])=><button type="button" key={address} onClick={()=>{setEmail(address);setPassword(code);setError("");}}>{role}<small>{address}</small></button>)}</div></details>
          )}
        </form>
      </section>
    </main>
  );
}

export default Login;
