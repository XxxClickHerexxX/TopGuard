import { Link } from "react-router-dom";
import { L } from "../site/i18n";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { EDU_TYPE_NAME, type Organization } from "../lib/types";
import { PageHeader } from "../components/Help";

export function Schools() {
  const { data, error, loading } = useAsync(async () => {
    const orgs = check(await supabase.from("organizations").select("*").order("name")) as Organization[];
    const students = check(await supabase.from("profiles").select("org_id").eq("role", "student")) as { org_id: string }[];
    const admins = check(await supabase.from("profiles").select("org_id").in("role", ["admin", "principal"])) as { org_id: string }[];
    const count = (rows: { org_id: string }[], id: string) => rows.filter((r) => r.org_id === id).length;
    return orgs.map((o) => ({ ...o, students: count(students, o.id), admins: count(admins, o.id) }));
  }, []);

  return (
    <div>
      <PageHeader title={L("All schools", "Bütün məktəblər", "Все школы")} subtitle={L("Add a school, draw its area on the map, and invite its admins.", "Məktəb əlavə edin, ərazisini xəritədə çəkin və adminlərini dəvət edin.", "Добавьте школу, отметьте её территорию на карте и пригласите администраторов.")}
        action={<Link className="button" to="/schools/new">{L("+ Add school", "+ Məktəb əlavə et", "+ Добавить школу")}</Link>} />
      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">{L("Loading…", "Yüklənir…", "Загрузка…")}</p> : data?.length === 0 ? (
        <div className="card"><p>{L("No schools yet. Add your first school to draw its geofence and invite its admin.", "Hələ məktəb yoxdur. Ərazisini çəkmək və adminini dəvət etmək üçün ilk məktəbi əlavə edin.", "Школ пока нет. Добавьте первую школу, чтобы отметить зону и пригласить администратора.")}</p></div>
      ) : (
        <table>
          <thead><tr><th>{L("Name", "Ad", "Название")}</th><th>{L("Type", "Növ", "Тип")}</th><th>{L("Email domain", "E-poçt domeni", "Домен почты")}</th><th>{L("Geofence", "Zona", "Геозона")}</th>
            <th>{L("Principal & IT admins", "Direktor və İT adminlər", "Директор и IT-админы")}</th><th>{L("Students", "Şagirdlər", "Ученики")}</th><th /></tr></thead>
          <tbody>
            {data?.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.name}</strong></td>
                <td>{EDU_TYPE_NAME[o.edu_type] ?? o.edu_type}{o.schedule_by_group ? <div className="muted small">{L("Times per group", "Hər qrup üçün öz vaxtı", "Время по группам")}</div> : null}</td>
                <td>{o.email_domain ? `@${o.email_domain}` : <span className="muted">{L("Invite only", "Yalnız dəvətlə", "Только по приглашению")}</span>}</td>
                <td>{o.geofence_lat != null ? `${o.geofence_radius_m} m` : <span className="badge warn">{L("Not set", "Təyin olunmayıb", "Не задано")}</span>}</td>
                <td>{o.admins}</td>
                <td>{o.students}</td>
                <td className="right">
                  <Link to={`/schools/${o.id}/setup`}>{L("Setup", "Ayarlar", "Настройка")}</Link>{" · "}
                  <Link to={`/s/${o.id}/overview`}>{L("Open", "Aç", "Открыть")}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
