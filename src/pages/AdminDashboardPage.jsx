import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleUserRound,
  FileImage,
  LayoutDashboard,
  LogOut,
  KeyRound,
  MessageSquareText,
  Pencil,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  UsersRound,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider.jsx";
import { normalizeLearningPoints } from "../lib/courseFormValues.js";
import { defaultSiteSettings } from "../lib/siteDefaults.js";
import { supabase } from "../lib/adminSupabase.js";
import logoImage from "../../assets/traderafroz-logo.png";
import {
  deleteMedia,
  deleteRow,
  fetchCourses,
  fetchEnquiries,
  fetchOverview,
  fetchSettings,
  fetchTestimonials,
  getProfile,
  listMedia,
  saveProfile,
  saveRow,
  saveSettings,
  updateEnquiryStatus,
  updatePassword,
  uploadMedia,
} from "../services/adminApi.js";
import { getPublicMediaUrl } from "../services/publicContent.js";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "website", label: "Website content", icon: Settings },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "testimonials", label: "Testimonials", icon: UsersRound },
  { id: "enquiries", label: "Enquiries", icon: MessageSquareText },
  { id: "media", label: "Media library", icon: FileImage },
  { id: "account", label: "Admin settings", icon: CircleUserRound },
];

const labels = Object.fromEntries(navigation.map((item) => [item.id, item.label]));
const blankCourse = {
  title: "", slug: "", category: "", description: "", learning_points: "",
  fee: "", fee_currency: "USD", format: "online", image_path: "",
  sort_order: 0, is_published: false,
};
const blankTestimonial = {
  student_name: "", review_text: "", photo_path: "",
  approval_status: "pending", permission_confirmed: false,
};

function DisplayDate({ value }) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function StatusBadge({ children }) {
  return <span className={`status-badge status-${String(children).toLowerCase()}`}>{children}</span>;
}

function EmptyState({ title, children }) {
  return <div className="admin-empty"><span className="admin-empty-icon"><FileImage size={20} /></span><strong>{title}</strong><p>{children}</p></div>;
}

function OverviewModule({ data }) {
  return (
    <div className="admin-module">
      <div className="admin-metrics">
        {[
          ["Total enquiries", data?.enquiryCount, MessageSquareText],
          ["Total courses", data?.courseCount, BookOpen],
          ["Total testimonials", data?.testimonialCount, UsersRound],
        ].map(([label, count, Icon]) => (
          <article className="admin-metric" key={label}>
            <span className="admin-metric-icon"><Icon size={18} /></span>
            <span>{label}</span>
            <strong>{count ?? "—"}</strong>
          </article>
        ))}
      </div>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><h2>Recent enquiries</h2><p>Latest messages received from the website.</p></div>
          <span className="admin-live-tag"><i></i> Live data</span>
        </div>
        {data?.recentEnquiries?.length ? (
          <div className="admin-table-wrap">
            <table>
              <thead><tr><th>Student</th><th>Enquiry</th><th>Status</th><th>Received</th></tr></thead>
              <tbody>{data.recentEnquiries.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong><small>{item.email}</small></td>
                  <td className="admin-message-cell">{item.message}</td>
                  <td><StatusBadge>{item.status}</StatusBadge></td>
                  <td><DisplayDate value={item.created_at} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptyState title="No enquiries yet">New website enquiries will be listed here.</EmptyState>}
      </section>
      <p className="admin-footnote">Counts and recent activity are read directly from Supabase; no sample statistics are displayed.</p>
    </div>
  );
}

function WebsiteModule({ settings, onSave, busy }) {
  const content = settings || { ...defaultSiteSettings, id: "main" };
  return (
    <form className="admin-panel admin-form" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Object.fromEntries(new FormData(form).entries());
      for (const key of ["contact_email", "whatsapp_url", "instagram_url"]) {
        if (!values[key].trim()) values[key] = null;
      }
      onSave({
        ...values,
        id: "main",
      });
    }}>
      <div className="admin-panel-heading">
        <div><h2>Public website content</h2><p>Changes appear on the public site after saving.</p></div>
        <Save size={18} />
      </div>
      <div className="admin-form-grid">
        <label>Hero heading<input name="hero_heading" defaultValue={content.hero_heading} required maxLength={100} /></label>
        <label>Hero highlighted heading<input name="hero_heading_accent" defaultValue={content.hero_heading_accent} required maxLength={100} /></label>
        <label className="span-all">Hero description<textarea name="hero_description" defaultValue={content.hero_description} required minLength={20} maxLength={500} rows="3" /></label>
        <label>About heading<input name="about_heading" defaultValue={content.about_heading} required maxLength={140} /></label>
        <label>Profile image path<input name="profile_image_path" defaultValue={content.profile_image_path || ""} placeholder="profiles/filename.webp" /></label>
        <label className="span-all">About introduction<textarea name="about_intro" defaultValue={content.about_intro} required maxLength={500} rows="3" /></label>
        <label className="span-all">About description<textarea name="about_description" defaultValue={content.about_description} maxLength={1000} rows="3" /></label>
        <label className="span-all">Trading journey / verified biography<textarea name="trading_journey" defaultValue={content.trading_journey || ""} maxLength={1200} rows="3" placeholder="Add only verified experience and achievements." /></label>
        <label>Contact email<input name="contact_email" type="email" defaultValue={content.contact_email || ""} maxLength={254} /></label>
        <label>WhatsApp URL<input name="whatsapp_url" type="url" defaultValue={content.whatsapp_url || ""} placeholder="https://wa.me/..." maxLength={300} /></label>
        <label>Instagram URL<input name="instagram_url" type="url" defaultValue={content.instagram_url || ""} placeholder="https://instagram.com/..." maxLength={300} /></label>
        <label className="span-all">Contact introduction<textarea name="contact_intro" defaultValue={content.contact_intro || ""} maxLength={500} rows="3" /></label>
      </div>
      <div className="admin-form-actions"><button className="admin-button" disabled={busy}><Save size={16} />{busy ? "Saving…" : "Save website content"}</button></div>
    </form>
  );
}

function CourseForm({ initial, onSave, onCancel, busy }) {
  const [values, setValues] = useState(initial || blankCourse);
  useEffect(() => setValues(initial || blankCourse), [initial]);
  function update(event) {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }
  function submit(event) {
    event.preventDefault();
    onSave({
      ...(values.id ? { id: values.id } : {}),
      title: values.title.trim(),
      slug: values.slug.trim(),
      category: values.category.trim(),
      description: values.description.trim(),
      fee: values.fee == null || values.fee === "" ? null : Number(values.fee),
      fee_currency: values.fee_currency.trim().toUpperCase(),
      format: values.format,
      image_path: values.image_path.trim(),
      sort_order: Number(values.sort_order || 0),
      is_published: Boolean(values.is_published),
      learning_points: normalizeLearningPoints(values.learning_points),
    });
  }
  return (
    <form className="admin-panel admin-form editor-form" onSubmit={submit}>
      <div className="admin-panel-heading"><div><h2>{values.id ? "Edit course" : "Create course"}</h2><p>Only publish courses with confirmed details.</p></div>{values.id && <button className="admin-icon-button" type="button" aria-label="Cancel edit" onClick={onCancel}><X size={17} /></button>}</div>
      <div className="admin-form-grid">
        <label>Course title<input name="title" value={values.title} onChange={update} required maxLength={140} /></label>
        <label>URL slug<input name="slug" value={values.slug} onChange={update} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={160} /></label>
        <label>Category<input name="category" value={values.category} onChange={update} maxLength={60} /></label>
        <label>Format<select name="format" value={values.format} onChange={update}><option value="online">Online</option><option value="offline">Offline</option><option value="hybrid">Hybrid</option></select></label>
        <label className="span-all">Description<textarea name="description" value={values.description} onChange={update} required minLength={10} maxLength={1000} rows="3" /></label>
        <label className="span-all">What students will learn <small>One item per line</small><textarea name="learning_points" value={Array.isArray(values.learning_points) ? values.learning_points.join("\n") : values.learning_points} onChange={update} rows="4" maxLength={2000} /></label>
        <label>Fee<input name="fee" type="number" min="0" step="0.01" value={values.fee ?? ""} onChange={update} placeholder="Leave blank to show Enquire" /></label>
        <label>Fee currency<input name="fee_currency" value={values.fee_currency || "USD"} onChange={update} minLength={3} maxLength={3} /></label>
        <label>Display order<input name="sort_order" type="number" min="0" step="1" value={values.sort_order ?? 0} onChange={update} /></label>
        <label>Image path<input name="image_path" value={values.image_path || ""} onChange={update} placeholder="courses/filename.webp" /></label>
        <label className="admin-checkbox span-all"><input name="is_published" type="checkbox" checked={Boolean(values.is_published)} onChange={update} /> Publish this course on the public website</label>
      </div>
      <div className="admin-form-actions"><button className="admin-button" disabled={busy}><Save size={16} />{busy ? "Saving…" : "Save course"}</button></div>
    </form>
  );
}

function isCourseEnquiryLink(value) {
  if (/^#[A-Za-z][A-Za-z0-9_-]*$/.test(value)) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function CoursePricingForm({ settings, onSave, busy }) {
  const [linkError, setLinkError] = useState("");
  const content = { ...defaultSiteSettings, ...settings };

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const linkFields = ["online_course_enquiry_url", "offline_course_enquiry_url"];

    for (const field of linkFields) values[field] = values[field].trim();
    if (linkFields.some((field) => !isCourseEnquiryLink(values[field]))) {
      setLinkError("Use a full http(s) URL or an in-page link such as #contact.");
      return;
    }

    setLinkError("");
    for (const field of ["online_course_list_price", "online_course_offer_price", "offline_course_list_price", "offline_course_offer_price"]) {
      values[field] = Number(values[field]);
    }
    for (const field of ["online_course_coupon", "offline_course_coupon"]) {
      values[field] = values[field].trim().toUpperCase();
    }

    const savedSettings = { ...content, ...values, id: "main" };
    delete savedSettings.created_at;
    delete savedSettings.updated_at;
    onSave(savedSettings);
  }

  return (
    <form className="admin-panel admin-form" onSubmit={submit}>
      <div className="admin-panel-heading">
        <div><h2>Course pricing and enquiry links</h2><p>Update the public course prices, coupon codes, and enquiry button destinations.</p></div>
        <Save size={18} />
      </div>
      <fieldset className="admin-form-fieldset">
        <legend>Online course</legend>
        <div className="admin-form-grid">
          <label>List price (INR)<input name="online_course_list_price" type="number" min="0" step="0.01" defaultValue={content.online_course_list_price} required /></label>
          <label>Offer price (INR)<input name="online_course_offer_price" type="number" min="0" step="0.01" defaultValue={content.online_course_offer_price} required /></label>
          <label>Coupon code<input name="online_course_coupon" defaultValue={content.online_course_coupon} required maxLength={32} /></label>
          <label>“Enquire about this course” link<input name="online_course_enquiry_url" defaultValue={content.online_course_enquiry_url} required maxLength={2048} placeholder="#contact or https://..." /></label>
        </div>
      </fieldset>
      <fieldset className="admin-form-fieldset">
        <legend>Offline course</legend>
        <div className="admin-form-grid">
          <label>List price (INR)<input name="offline_course_list_price" type="number" min="0" step="0.01" defaultValue={content.offline_course_list_price} required /></label>
          <label>Offer price (INR)<input name="offline_course_offer_price" type="number" min="0" step="0.01" defaultValue={content.offline_course_offer_price} required /></label>
          <label>Coupon code<input name="offline_course_coupon" defaultValue={content.offline_course_coupon} required maxLength={32} /></label>
          <label>“Enquire about this course” link<input name="offline_course_enquiry_url" defaultValue={content.offline_course_enquiry_url} required maxLength={2048} placeholder="#contact or https://..." /></label>
        </div>
      </fieldset>
      {linkError && <p className="admin-alert" role="alert">{linkError}</p>}
      <div className="admin-form-actions"><button className="admin-button" disabled={busy}><Save size={16} />{busy ? "Saving…" : "Save course settings"}</button></div>
    </form>
  );
}

function CoursesModule({ data, onSave, onDelete, onPricingSave, busy }) {
  const courses = data?.courses;
  const settings = data?.settings;
  const [editing, setEditing] = useState(null);
  const courseToEdit = useMemo(() => courses?.find((course) => course.id === editing) || null, [courses, editing]);
  const rows = courses || [];
  return (
    <div className="admin-module">
      <CoursePricingForm settings={settings} busy={busy} onSave={onPricingSave} />
      {editing === "new" || courseToEdit
        ? <CourseForm key={editing} initial={courseToEdit} busy={busy} onCancel={() => setEditing(null)} onSave={(row) => onSave({ ...row, ...(courseToEdit?.id ? { id: courseToEdit.id } : {}) }, () => setEditing(null))} />
        : <div className="admin-panel-heading admin-add-row"><div><h2>Courses</h2><p>{rows.length} course records in the database.</p></div><button className="admin-button" onClick={() => setEditing("new")}><Plus size={16} />Add course</button></div>}
      {rows.length ? (
        <div className="admin-panel admin-table-wrap">
          <table>
            <thead><tr><th>Course</th><th>Fee</th><th>Format</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{rows.map((course) => (
              <tr key={course.id}>
                <td><strong>{course.title}</strong><small>/{course.slug}</small></td>
                <td>{course.fee == null ? "Enquire" : `${course.fee_currency} ${course.fee}`}</td>
                <td>{course.format}</td>
                <td><StatusBadge>{course.is_published ? "published" : "draft"}</StatusBadge></td>
                <td className="admin-row-actions">
                  <button className="admin-icon-button" title="Edit course" aria-label={`Edit ${course.title}`} onClick={() => setEditing(course.id)}><Pencil size={15} /></button>
                  <button className="admin-icon-button danger" title="Delete course" aria-label={`Delete ${course.title}`} onClick={() => onDelete("courses", course.id, course.title)}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="admin-panel"><EmptyState title="No courses yet">Create a course when its details and fee are confirmed. Unpublished courses stay off the public site.</EmptyState></div>}
    </div>
  );
}

function TestimonialForm({ initial, onSave, busy, onCancel }) {
  const [values, setValues] = useState(initial || blankTestimonial);
  useEffect(() => setValues(initial || blankTestimonial), [initial]);
  function update(event) {
    const { name, value, checked, type } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }
  return (
    <form className="admin-panel admin-form editor-form" onSubmit={(event) => {
      event.preventDefault();
      onSave({
        ...(values.id ? { id: values.id } : {}),
        student_name: values.student_name.trim(),
        review_text: values.review_text.trim(),
        photo_path: values.photo_path.trim(),
        approval_status: values.approval_status,
        permission_confirmed: Boolean(values.permission_confirmed),
      });
    }}>
      <div className="admin-panel-heading"><div><h2>{values.id ? "Edit testimonial" : "Add testimonial"}</h2><p>Publish only genuine feedback shared with permission.</p></div>{values.id && <button className="admin-icon-button" type="button" aria-label="Cancel edit" onClick={onCancel}><X size={17} /></button>}</div>
      <div className="admin-form-grid">
        <label>Student name<input name="student_name" value={values.student_name} onChange={update} required maxLength={100} /></label>
        <label>Photo path<input name="photo_path" value={values.photo_path || ""} onChange={update} placeholder="testimonials/filename.webp" /></label>
        <label className="span-all">Review<textarea name="review_text" value={values.review_text} onChange={update} required minLength={10} maxLength={1500} rows="4" /></label>
        <label>Status<select name="approval_status" value={values.approval_status} onChange={update}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label>
        <label className="admin-checkbox"><input name="permission_confirmed" type="checkbox" checked={Boolean(values.permission_confirmed)} onChange={update} /> Permission to publish confirmed</label>
      </div>
      <div className="admin-form-actions"><button className="admin-button" disabled={busy}><Save size={16} />{busy ? "Saving…" : "Save testimonial"}</button></div>
    </form>
  );
}

function TestimonialsModule({ testimonials, onSave, onDelete, busy }) {
  const [editing, setEditing] = useState(null);
  const rows = testimonials || [];
  const selected = rows.find((item) => item.id === editing) || null;
  return (
    <div className="admin-module">
      {editing === "new" || selected
        ? <TestimonialForm key={editing} initial={selected} busy={busy} onCancel={() => setEditing(null)} onSave={(row) => onSave(row, () => setEditing(null))} />
        : <div className="admin-panel-heading admin-add-row"><div><h2>Student testimonials</h2><p>Only approved, permission-confirmed reviews appear publicly.</p></div><button className="admin-button" onClick={() => setEditing("new")}><Plus size={16} />Add testimonial</button></div>}
      {rows.length ? (
        <div className="admin-panel admin-table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Review</th><th>Permission</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{rows.map((item) => (
              <tr key={item.id}>
                <td><strong>{item.student_name}</strong><small><DisplayDate value={item.created_at} /></small></td>
                <td className="admin-message-cell">{item.review_text}</td>
                <td>{item.permission_confirmed ? "Confirmed" : "Not confirmed"}</td>
                <td><StatusBadge>{item.approval_status}</StatusBadge></td>
                <td className="admin-row-actions">
                  <button className="admin-icon-button" aria-label={`Edit review by ${item.student_name}`} onClick={() => setEditing(item.id)}><Pencil size={15} /></button>
                  <button className="admin-icon-button danger" aria-label={`Delete review by ${item.student_name}`} onClick={() => onDelete("testimonials", item.id, item.student_name)}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <div className="admin-panel"><EmptyState title="No testimonials yet">Add genuine student feedback only after you have permission to publish it.</EmptyState></div>}
    </div>
  );
}

function EnquiriesModule({ enquiries, onStatus, onDelete, busy }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const allRows = enquiries || [];
  const counts = allRows.reduce((total, item) => {
    total[item.status] = (total[item.status] || 0) + 1;
    return total;
  }, { new: 0, contacted: 0, closed: 0 });
  const normalizedQuery = query.trim().toLowerCase();
  const rows = allRows.filter((item) =>
    (statusFilter === "all" || item.status === statusFilter)
      && `${item.name} ${item.email} ${item.message} ${item.courseTitle}`.toLowerCase().includes(normalizedQuery),
  );
  const hasFilters = Boolean(normalizedQuery) || statusFilter !== "all";
  return (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h2>Website enquiries</h2>
          <p>{allRows.length} total · {counts.new} new · {counts.contacted} contacted · {counts.closed} closed</p>
        </div>
        <div className="admin-enquiry-tools">
          <label className="admin-enquiry-filter">
            <span className="sr-only">Filter enquiries by status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          <label className="admin-search"><span className="sr-only">Search enquiries</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search enquiries…" /></label>
        </div>
      </div>
      {rows.length ? (
        <div className="admin-table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Message</th><th>Course</th><th>Status</th><th>Received</th><th>Actions</th></tr></thead>
            <tbody>{rows.map((item) => (
              <Fragment key={item.id}>
                <tr>
                  <td><strong>{item.name}</strong><a className="admin-table-link" href={`mailto:${item.email}`}>{item.email}</a></td>
                  <td>
                    <button
                      className="admin-message-preview"
                      type="button"
                      aria-expanded={expandedId === item.id}
                      aria-controls={`enquiry-message-${item.id}`}
                      onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                    >
                      <span className="admin-message-preview-text">{item.message}</span>
                      <span>{expandedId === item.id ? "Hide full message" : "Read full message"}</span>
                    </button>
                  </td>
                  <td>{item.courseTitle}</td>
                  <td>
                    <select aria-label={`Status for ${item.name}`} value={item.status} disabled={busy} onChange={(event) => onStatus(item.id, event.target.value)}>
                      <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                    </select>
                  </td>
                  <td><DisplayDate value={item.created_at} /></td>
                  <td><button className="admin-icon-button danger" aria-label={`Delete enquiry from ${item.name}`} onClick={() => onDelete("enquiries", item.id, item.name)}><Trash2 size={15} /></button></td>
                </tr>
                {expandedId === item.id && (
                  <tr key={`${item.id}-message`}>
                    <td className="admin-enquiry-detail-cell" colSpan="6" id={`enquiry-message-${item.id}`}>{item.message}</td>
                  </tr>
                )}
              </Fragment>
            ))}</tbody>
          </table>
        </div>
      ) : <EmptyState title={hasFilters ? "No matching enquiries" : "No enquiries yet"}>{hasFilters ? "Try a different search or status." : "New website form submissions will appear here."}</EmptyState>}
    </section>
  );
}

function MediaModule({ media, onUploaded, onDelete, busy }) {
  const [folder, setFolder] = useState("general");
  const [uploadError, setUploadError] = useState("");
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = form.elements.image.files[0];
    setUploadError("");
    try {
      const path = await uploadMedia(file, folder);
      form.reset();
      onUploaded(path);
    } catch (error) {
      setUploadError(error.message);
    }
  }
  return (
    <div className="admin-module">
      <form className="admin-panel admin-upload" onSubmit={submit}>
        <div><span className="admin-kicker">SUPABASE STORAGE</span><h2>Upload an image</h2><p>PNG, JPEG, or WebP · up to 5 MB.</p></div>
        <label>Save to<select value={folder} onChange={(event) => setFolder(event.target.value)}><option value="general">General</option><option value="profiles">Profiles</option><option value="courses">Courses</option><option value="testimonials">Testimonials</option></select></label>
        <label className="file-picker">Choose image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" required /></label>
        <button className="admin-button" disabled={busy}><Upload size={16} />Upload</button>
        {uploadError && <p className="admin-alert span-all" role="alert">{uploadError}</p>}
      </form>
      {media?.length ? (
        <div className="media-grid">{media.map((item) => (
          <article className="media-card" key={item.path}>
            <img src={getPublicMediaUrl(item.path)} alt="" loading="lazy" />
            <div><strong title={item.path}>{item.name}</strong><small>{item.path}</small></div>
            <div className="media-actions">
              <button className="admin-secondary-button" onClick={() => navigator.clipboard.writeText(item.path)}>Copy path</button>
              <button className="admin-icon-button danger" aria-label={`Delete ${item.path}`} onClick={() => onDelete(item.path)}><Trash2 size={15} /></button>
            </div>
          </article>
        ))}</div>
      ) : <section className="admin-panel"><EmptyState title="No uploaded media">Upload an image to manage it here. Select its path in website or course settings.</EmptyState></section>}
    </div>
  );
}

function AccountModule({ session, profile, onProfileSave, busy }) {
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  return (
    <div className="admin-module settings-stack">
      <form className="admin-panel admin-form" onSubmit={(event) => {
        event.preventDefault();
        onProfileSave(session.user.id, event.currentTarget.elements.display_name.value);
      }}>
        <div className="admin-panel-heading"><div><h2>Administrator profile</h2><p>Account access is managed through Supabase Auth.</p></div><ShieldCheck size={18} /></div>
        <div className="admin-form-grid">
          <label>Email address<input value={session.user.email || ""} readOnly /></label>
          <label>Display name<input name="display_name" defaultValue={profile?.display_name || ""} required minLength={2} maxLength={80} /></label>
          <label>Role<input value="Administrator" readOnly /></label>
        </div>
        <div className="admin-form-actions"><button className="admin-button" disabled={busy}><Save size={16} />Save profile</button></div>
      </form>
      <form className="admin-panel admin-form" onSubmit={async (event) => {
        event.preventDefault();
        setPasswordError("");
        setPasswordNotice("");
        const form = event.currentTarget;
        const password = form.elements.password.value;
        if (password.length < 12) {
          setPasswordError("Use a password with at least 12 characters.");
          return;
        }
        if (password !== form.elements.confirm.value) {
          setPasswordError("The password confirmation does not match.");
          return;
        }
        try {
          await updatePassword(password);
          form.reset();
          setPasswordNotice("Password updated successfully.");
        } catch (error) {
          setPasswordError(error.message || "Password could not be updated.");
        }
      }}>
        <div className="admin-panel-heading"><div><h2>Change password</h2><p>Use a unique password for this administrator account.</p></div></div>
        <div className="admin-form-grid">
          <label>New password<input name="password" type="password" autoComplete="new-password" required minLength={12} /></label>
          <label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" required minLength={12} /></label>
        </div>
        {passwordError && <p className="admin-alert" role="alert">{passwordError}</p>}
        {passwordNotice && <p className="admin-success" role="status">{passwordNotice}</p>}
        <div className="admin-form-actions"><button className="admin-button"><KeyRound size={16} />Update password</button></div>
      </form>
    </div>
  );
}

function loadModule(id, userId) {
  switch (id) {
    case "overview": return fetchOverview();
    case "website": return fetchSettings();
    case "courses": return Promise.all([fetchCourses(), fetchSettings()])
      .then(([courses, settings]) => ({ courses, settings }));
    case "testimonials": return fetchTestimonials();
    case "enquiries": return fetchEnquiries();
    case "media": return listMedia();
    case "account": return getProfile(userId);
    default: throw new Error("Unknown dashboard section.");
  }
}

export function AdminDashboardPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const result = await loadModule(active, session.user.id);
      setData(result);
    } catch (loadError) {
      setData(null);
      setError(loadError.message || `Could not load ${labels[active].toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [active, refresh, session.user.id]);

  useEffect(() => { reload(); }, [reload]);

  async function perform(action, message) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      setRefresh((value) => value + 1);
    } catch (actionError) {
      setError(actionError.message || "The requested change could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  function saveEntity(table, row, afterSave) {
    return perform(async () => {
      await saveRow(table, row);
      afterSave?.();
    }, "Changes saved.");
  }

  function deleteEntity(table, id, name) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    return perform(() => deleteRow(table, id), "Item deleted.");
  }

  async function logout() {
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError(signOutError.message);
        return;
      }
      navigate("/admin/login", { replace: true });
    } catch (signOutError) {
      setError(signOutError.message || "Sign out failed.");
    }
  }

  function renderModule() {
    if (loading) return <div className="admin-loading-inline" role="status">Loading {labels[active].toLowerCase()}…</div>;
    if (error && !data) return <div className="admin-alert" role="alert">{error}</div>;
    switch (active) {
      case "overview": return <OverviewModule data={data} />;
      case "website": return (
        <WebsiteModule settings={data} busy={busy} onSave={(values) =>
          perform(() => saveSettings(values), "Website content saved.")} />
      );
      case "courses": return (
        <CoursesModule data={data} busy={busy}
          onSave={(row, afterSave) => saveEntity("courses", row, afterSave)}
          onDelete={deleteEntity}
          onPricingSave={(values) => perform(() => saveSettings(values), "Course settings saved.")} />
      );
      case "testimonials": return (
        <TestimonialsModule testimonials={data} busy={busy}
          onSave={(row, afterSave) => saveEntity("testimonials", row, afterSave)}
          onDelete={deleteEntity} />
      );
      case "enquiries": return (
        <EnquiriesModule enquiries={data} busy={busy}
          onStatus={(id, status) => perform(() => updateEnquiryStatus(id, status), "Enquiry status updated.")}
          onDelete={deleteEntity} />
      );
      case "media": return (
        <MediaModule media={data} busy={busy}
          onUploaded={() => { setNotice("Image uploaded."); setRefresh((value) => value + 1); }}
          onDelete={(path) => {
            if (window.confirm(`Delete media file "${path}"?`)) perform(() => deleteMedia(path), "Media deleted.");
          }} />
      );
      case "account": return (
        <AccountModule session={session} profile={data} busy={busy}
          onProfileSave={(id, name) => perform(() => saveProfile(id, name), "Profile updated.")} />
      );
      default: return null;
    }
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/"><img src={logoImage} alt="" /><span>TRADERAFROZ<small>ADMIN CONSOLE</small></span></a>
        <span className="admin-nav-label">WORKSPACE</span>
        <nav aria-label="Admin sections">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={active === id ? "active" : ""} onClick={() => { setActive(id); setError(""); setNotice(""); }}>
              <Icon size={17} /><span>{label}</span>{active === id && <span className="admin-nav-indicator"></span>}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <a href="/" target="_blank" rel="noreferrer"><ArrowUpRight size={15} />View public website</a>
          <button onClick={logout}><LogOut size={15} />Sign out</button>
          <div className="admin-user-mini"><span>{(session.user.email || "A").slice(0, 1).toUpperCase()}</span><div><strong>{session.user.email}</strong><small>Administrator</small></div><ChevronDown size={14} /></div>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div><span className="admin-breadcrumb">Workspace /</span><strong>{labels[active]}</strong></div>
          <div className="admin-top-actions"><span className="admin-live-tag"><i></i> Supabase connected</span><button className="admin-icon-button" onClick={() => setRefresh((value) => value + 1)} aria-label="Refresh current section"><ArrowUpRight size={16} /></button></div>
        </header>
        <div className="admin-content">
          <div className="admin-page-heading">
            <div><span className="admin-kicker">TRADERAFROZ · ADMIN</span><h1>{labels[active]}</h1><p>Manage your website content and incoming student enquiries.</p></div>
            {active === "overview" && <span className="admin-date"><Check size={14} /> Data connected</span>}
          </div>
          {notice && <p className="admin-success" role="status">{notice}</p>}
          {error && data && <p className="admin-alert" role="alert">{error}</p>}
          {renderModule()}
        </div>
      </main>
    </div>
  );
}
