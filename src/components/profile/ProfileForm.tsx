import { useState } from "react";
import { api } from "../../services/api";
import { profile, type SignedInUser } from "../../services/storage";
import { resizeProfileImage } from "../../utils/resizeProfileImage";

type Props = {
  user: NonNullable<SignedInUser>;
  onSaved: (user: SignedInUser) => void;
  onClose: () => void;
  onMessage: (msg: string) => void;
};

export function ProfileForm({ user, onSaved, onClose, onMessage }: Props) {
  const [name, setName] = useState(user.name),
    [bio, setBio] = useState(user.bio),
    [avatar, setAvatar] = useState(user.avatar ?? ""),
    [cover, setCover] = useState(user.cover ?? "");

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || name.trim().length > 24) {
      onMessage("Your nickname must be between 2 and 24 characters.");
      return;
    }
    onMessage("");
    try {
      const result = await api.request<{ user: NonNullable<SignedInUser> }>("/profile", {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), bio: bio.trim(), avatar, cover }),
      });
      const next = { ...profile.get(), ...result.user, name: name.trim(), bio: bio.trim(), avatar, cover };
      profile.set(next);
      onSaved(next);
      onClose();
      onMessage("Profile saved. Your nickname is reserved.");
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Could not save your profile.");
    }
  };

  const loadImage = async (file: File | undefined, kind: "avatar" | "cover") => {
    if (!file) return;
    try {
      const image = await resizeProfileImage(file, kind === "avatar" ? 320 : 1600, kind === "avatar" ? 320 : 600);
      if (kind === "avatar") setAvatar(image);
      else setCover(image);
      onMessage("");
    } catch (error) {
      onMessage(error instanceof Error ? error.message : "Could not load that image.");
    }
  };

  return (
    <form className="profile-form" onSubmit={save}>
      <label>
        Display name
        <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={24} />
      </label>
      <label>
        Biography
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={180} />
      </label>
      <label>
        Profile picture
        <input type="file" accept="image/*" onChange={(e) => void loadImage(e.target.files?.[0], "avatar")} />
        <small>Choose an image for your avatar. It is saved in this browser.</small>
      </label>
      <label>
        Profile background
        <input type="file" accept="image/*" onChange={(e) => void loadImage(e.target.files?.[0], "cover")} />
        <small>Choose a wide image for the top of your profile.</small>
      </label>
      <button className="button primary">Save changes</button>
      <button className="button ghost" type="button" onClick={onClose}>
        Cancel
      </button>
    </form>
  );
}
