
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  MapPin,

  UserPlus,
} from "lucide-react";

import * as userService from "../services/userService";

import {matchesText} from "../services/catalog";
import ProfileEditor from "../components/ProfileEditor";
import {useQueryField} from "../hooks/useQueryField";
import BottomNav from "../components/BottomNav";

function Social({ currentUser,onUpdate }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [community, setCommunity] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query,setQuery]=useQueryField("usuario"),[editing,setEditing]=useState(false);
  const [followers,setFollowers]=useState([]);
  const [relation,setRelation]=useQueryField("relacion","todos");
  const matches=community.filter(u=>matchesText(query,[u.name,u.location]) &&
    (relation==="todos" || (relation==="seguidos" && u.isFollowing) || (relation==="seguidores" && followers.includes(u.id))));

  const [updatingUserId, setUpdatingUserId] = useState(null);

  // =====================================
  // CARGAR PERFIL Y COMUNIDAD
  // =====================================

  useEffect(() => {
    let active = true;

    async function loadSocialData() {
      try {
        setLoading(true);
        setError("");

        const [profileData, communityData, followerIds] = await Promise.all([
          userService.getProfile(currentUser.id),
          userService.getCommunity(currentUser.id),
          userService.getFollowers(currentUser.id),
        ]);

        if (active) {
          setProfile(profileData);
          setCommunity(communityData);
          setFollowers(followerIds);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "No se pudo cargar Social.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSocialData();

    return () => {
      active = false;
    };
  }, [currentUser.id]);

  // =====================================
  // SEGUIR / DEJAR DE SEGUIR
  // =====================================

  async function handleFollow(user) {
    try {
      setUpdatingUserId(user.id);

      if (user.isFollowing) {
        await userService.unfollowUser(currentUser.id, user.id);
      } else {
        await userService.followUser(currentUser.id, user.id);
      }

      setCommunity((previous) =>
        previous.map((item) =>
          item.id === user.id
            ? { ...item, isFollowing: !item.isFollowing }
            : item
        )
      );
    } catch (err) {
      setError(err.message || "No se pudo actualizar el seguimiento.");
    } finally {
      setUpdatingUserId(null);
    }
  }

  // =====================================
  // VER RUTAS DE OTRO USUARIO
  // =====================================

  const initials = (profile?.name || currentUser.name)
    .split(" ")
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div>

      <main className="social-content">
        {loading && (
          <div className="state-message">
            Cargando tu perfil...
          </div>
        )}

        {!loading && error && (
          <div className="form-error">{error}</div>
        )}

        {!loading && profile && (
          <>
            {/* PERFIL */}
            <section className="profile-header">
              <div className="profile-avatar">
                {profile.avatar ? (
                  <img src={profile.avatar} alt={profile.name} />
                ) : (
                  initials
                )}
              </div>

              <h1>{profile.name}</h1>

              <p>{profile.bio}</p>

              <span className="profile-location">
                <MapPin size={14} />
                {profile.location}
              </span>

              <div className="profile-statistics">
                <div>
                  <strong>{profile.createdRoutes}</strong>
                  <span>Rutas creadas</span>
                </div>

                <div className="profile-stat-divider" />

                <div>
                  <strong>{profile.completedTrips}</strong>
                  <span>Viajes</span>
                </div>
              </div>
            </section>

            <div className="actions"><button onClick={()=>setEditing(!editing)}>{editing?"Cancelar edición":"Editar perfil"}</button><button onClick={()=>navigate("/favoritos")}>Favoritos y colecciones</button></div>
            {editing&&<ProfileEditor profile={profile} onSave={u=>{setProfile(u);onUpdate(u);setEditing(false);}}/>}
            {/* PESTAÑAS */}
            <div className="social-tabs">
              <button
                type="button"
                className="social-tab"
                onClick={() => navigate("/mis-rutas")}
              >
                Mis Rutas
              </button>

              <span className="social-tab social-tab--active">Amigos</span>
            </div>

            {/* COMUNIDAD */}
            <section className="community-section">
              <div className="community-heading">
                <div>
                  <h2>Tu comunidad</h2>
                  <p>Conecta y descubre nuevas rutas.</p>
                </div>

                <span className="community-count">
                  {community.length} personas
                </span>
              </div>

              {/* LISTA DE USUARIOS */}
              <div className="community-list">
                <label>Mostrar personas<select aria-label="Mostrar personas" className="field" value={relation} onChange={e=>setRelation(e.target.value)}>
                  <option value="todos">Toda la comunidad</option><option value="seguidores">Mis seguidores</option><option value="seguidos">Mis seguidos</option>
                </select></label>
                <label>Buscar usuarios<input className="field" value={query} onChange={e=>setQuery(e.target.value)}/></label>
                {!matches.length&&<p>No se encontraron usuarios.</p>}
                {matches.map((user) => {
                  const userInitials = user.name
                    .split(" ")
                    .map((word) => word[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase();

                  return (
                    <article
                      className="community-user"
                      key={user.id}
                    >
                      <div className="community-avatar">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} />
                        ) : (
                          userInitials
                        )}
                      </div>

                      <div className="community-user__info">
                        <h3>{user.name}</h3>

                        <p>
                          {user.createdRoutes} rutas compartidas
                        </p>

                        <small>{user.location}</small>
                      </div>

                      <div className="community-user__actions">
                        <button
                          type="button"
                          className="community-view-button"
                          onClick={() => navigate(`/perfiles/${user.id}`)}
                        >
                          Ver perfil
                        </button>

                        <button
                          type="button"
                          className={`community-follow-button ${
                            user.isFollowing
                              ? "is-following"
                              : ""
                          }`}
                          disabled={updatingUserId === user.id}
                          onClick={() => handleFollow(user)}
                        >
                          {updatingUserId === user.id
                            ? "..."
                            : user.isFollowing
                              ? "Siguiendo"
                              : (
                                <>
                                  <UserPlus size={14} />
                                  Seguir
                                </>
                              )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

          </>
        )}

        <p className="community-footer">
          Las mejores rutas se descubren juntos.
        </p>
      </main>

      <BottomNav active="social" />
    </div>
  );
}

export default Social;
