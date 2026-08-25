"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Plus, Send, Users, X, User as UserIcon, Calendar, MapPin, Mail } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

type User = {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  age?: number | string;
  gender?: string;
  city?: string;
  country?: string;
  role?: string;
};

type Message = {
  _id?: string;
  sender: string;
  senderName: string;
  text: string;
  createdAt?: string;
};

type Group = { _id: string; name: string; type: string; members: User[] };

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:10000";
const socketUrl = API_URL.replace(/^http/, "ws");

// Helper component to render beautiful initials or image avatar
const Avatar = ({ user, className = "w-10 h-10" }: { user?: Partial<User> | null; className?: string }) => {
  const [imgError, setImgError] = useState(false);
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const getBgColor = (name?: string) => {
    if (!name) return "bg-[#2563eb]";
    const colors = [
      "bg-[#2563eb]", // blue
      "bg-[#118B50]", // green
      "bg-[#5E936C]", // sage
      "bg-[#3E3F29]", // dark green
      "bg-[#84B179]", // light green
      "bg-[#25671E]", // deep green
      "bg-[#DA4848]", // red
      "bg-[#87B6BC]", // blue-gray
      "bg-[#112D4E]", // navy
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  if (user?.avatar && !imgError) {
    return (
      <img
        src={user.avatar}
        alt={user.name || "Avatar"}
        onError={() => setImgError(true)}
        className={`${className} rounded-full object-cover shrink-0 border border-black/5`}
      />
    );
  }

  const initialsBg = getBgColor(user?.name);
  return (
    <div
      className={`${className} ${initialsBg} flex items-center justify-center rounded-full text-white font-bold text-xs uppercase tracking-wider shrink-0 shadow-sm border border-black/5`}
    >
      {initials}
    </div>
  );
};

// Helper to format timestamps to HH:MM format matching the screenshot
const formatMessageTime = (createdAt?: string) => {
  const date = createdAt ? new Date(createdAt) : new Date();
  if (isNaN(date.getTime())) return "";
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const minStr = minutes < 10 ? "0" + minutes : minutes;
  return `${hours}:${minStr}`;
};

export default function ChatWorkspace() {
  const { token, user } = useSelector((state: RootState) => state.auth);
  const isAdmin = user?.role === "admin";
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: "",
    type: "Discussion",
  });
  
  // Profile viewer details
  const [profileToShow, setProfileToShow] = useState<Partial<User> | null>(null);
  const [showMembersList, setShowMembersList] = useState(false);

  const socket = useRef<WebSocket | null>(null);
  const messagesEnd = useRef<HTMLDivElement | null>(null);

  const api = async (path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_URL}/api/v1/chat${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
    if (!response.ok) throw new Error("Unable to load chat data");
    return response.json();
  };

  useEffect(() => {
    if (!token) return;
    const loadGroups = () =>
      api("/groups")
        .then((groupData) => {
          setGroups(groupData.groups);
          setSelectedGroup((current) => current || groupData.groups[0] || null);
        })
        .catch(() => undefined);
    loadGroups();
    const refreshTimer = window.setInterval(loadGroups, 5000);
    return () => window.clearInterval(refreshTimer);
  }, [token]);

  useEffect(() => {
    if (!token || !selectedGroup) return;
    api(`/groups/${selectedGroup._id}/messages`)
      .then((data) => setMessages(data.messages))
      .catch(() => setMessages([]));
    socket.current?.close();
    const connection = new WebSocket(
      `${socketUrl}?token=${encodeURIComponent(token)}`,
      "chat",
    );
    socket.current = connection;
    connection.onopen = () =>
      connection.send(
        JSON.stringify({ type: "join", groupId: selectedGroup._id }),
      );
    connection.onmessage = (event) => {
      const data = JSON.parse(event.data) as {
        type: string;
        message?: Message;
      };
      if (data.type === "message" && data.message)
        setMessages((current) => [...current, data.message as Message]);
    };
    return () => connection.close();
  }, [selectedGroup, token]);

  // Scroll to bottom on load / updates
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedGroup]);

  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    if (
      !text.trim() ||
      !selectedGroup ||
      socket.current?.readyState !== WebSocket.OPEN
    )
      return;
    socket.current.send(JSON.stringify({ type: "message", text }));
    setText("");
  };

  const createGroup = async (event: FormEvent) => {
    event.preventDefault();
    const data = await api("/groups", {
      method: "POST",
      body: JSON.stringify(newGroup),
    });
    setGroups((current) => [data.group, ...current]);
    setSelectedGroup(data.group);
    setNewGroup({ name: "", type: "Discussion" });
    setShowCreate(false);
  };

  // Helper to open user profile
  const handleUserClick = (senderId: string, senderName: string) => {
    if (senderId === user?._id) {
      setProfileToShow(user);
      return;
    }
    const member = selectedGroup?.members.find((m) => m._id === senderId);
    if (member) {
      setProfileToShow(member);
    } else {
      setProfileToShow({
        _id: senderId,
        name: senderName,
        email: "Not Shared",
        role: "Member",
      });
    }
  };

  if (!token)
    return (
      <main className="min-h-screen pt-32 text-center">
        Please log in to use chat.
      </main>
    );

  return (
    <main className="min-h-screen bg-[#eef6f5] pt-24 pb-10 md:pt-32 flex flex-col justify-start">
      {/* Outer Flex Container with fixed responsive height to allow nested scrolling */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 md:flex-row md:px-8 h-200 md:h-170">
        
        {/* LEFT SIDEBAR: Chat Rooms */}
        <aside className="w-full shrink-0 rounded-3xl bg-white p-5 shadow-sm md:w-80 flex flex-col h-70 md:h-full overflow-hidden">
          <div className="mb-5 flex items-center justify-between shrink-0">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/40">
                Community
              </p>
              <h1 className="text-3xl font-black">Chat rooms</h1>
            </div>
            {isAdmin && (
              <button
                type="button"
                title="Create a group"
                onClick={() => setShowCreate(true)}
                className="cursor-pointer rounded-full bg-black p-3 text-white hover:bg-black/75 transition-all"
              >
                <Plus size={18} />
              </button>
            )}
          </div>
          
          {/* Scrollable list of chat rooms */}
          <div className="space-y-2 flex-1 overflow-y-auto pr-1">
            {groups.map((group) => (
              <button
                key={group._id}
                onClick={() => setSelectedGroup(group)}
                className={`w-full rounded-2xl p-4 text-left transition ${
                  selectedGroup?._id === group._id
                    ? "bg-black text-white"
                    : "bg-[#f1f7f6] hover:bg-[#dbeceb]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`rounded-xl p-2 transition ${selectedGroup?._id === group._id ? "bg-white/20 text-white" : "bg-[#d4e8e5] text-black"}`}>
                    <Users size={17} />
                  </span>
                  <span className="min-w-0">
                    <strong className="block truncate">{group.name}</strong>
                    <small className={`opacity-60 block truncate ${selectedGroup?._id === group._id ? "text-white/60" : "text-black/60"}`}>
                      {group.type} · {group.members.length} members
                    </small>
                  </span>
                </div>
              </button>
            ))}
            {!groups.length && (
              <p className="rounded-2xl bg-[#f1f7f6] p-4 text-sm text-black/55">
                {isAdmin
                  ? "Create your first room."
                  : "An admin has not created a room yet."}
              </p>
            )}
          </div>
        </aside>

        {/* RIGHT AREA: Chat Panel */}
        <section className="flex flex-1 flex-col overflow-hidden rounded-3xl bg-white shadow-sm h-120 md:h-full">
          {/* Header */}
          <header className="border-b border-black/5 px-6 py-5 shrink-0 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/40">
                {selectedGroup?.type || "Start a conversation"}
              </p>
              <h2 className="text-2xl font-black">
                {selectedGroup?.name || "Your circle"}
              </h2>
            </div>

            {/* Clickable Member list avatars in chat head */}
            {selectedGroup && selectedGroup.members && selectedGroup.members.length > 0 && (
              <div className="flex items-center gap-1.5 bg-[#f1f7f6] py-1.5 px-3 rounded-2xl border border-black/5 max-w-[50%]">
                <span className="text-[10px] font-bold text-black/40 uppercase tracking-widest hidden sm:inline mr-1">
                  Members:
                </span>
                <div className="flex -space-x-2.5 overflow-hidden">
                  {selectedGroup.members.slice(0, 4).map((member) => (
                    <button
                      key={member._id}
                      onClick={() => handleUserClick(member._id, member.name)}
                      title={`View ${member.name}'s profile`}
                      className="relative block focus:outline-none transition-transform hover:scale-110 active:scale-90"
                    >
                      <Avatar user={member} className="w-8 h-8 ring-2 ring-white" />
                    </button>
                  ))}
                </div>
                {selectedGroup.members.length > 4 && (
                  <button
                    onClick={() => setShowMembersList(true)}
                    className="text-xs font-bold text-black pl-1 hover:underline cursor-pointer"
                  >
                    +{selectedGroup.members.length - 4}
                  </button>
                )}
              </div>
            )}
          </header>

          {/* Messages list (scrollable, automatically scrolling to bottom) */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-[#fafcfb] p-6 scrollbar-thin">
            {messages.map((message, index) => {
              const isMe = message.sender === user?._id;
              
              if (isMe) {
                // Sent message (pink bubble, white text, align right, avatar on right)
                return (
                  <div
                    key={message._id || `${message.createdAt}-${index}`}
                    className="flex justify-end items-end gap-3 mb-4 group/msg animate-in fade-in slide-in-from-bottom-2 duration-200"
                  >
                    {/* Send bubble */}
                    <div className="relative max-w-[75%] bg-[#2563eb] text-white rounded-[20px] rounded-br-sm px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                      
                      {/* Time and Ticks */}
                      <div className="flex items-center justify-end gap-1 text-[10px] text-white/70 font-semibold select-none mt-1.5">
                        <span>{formatMessageTime(message.createdAt)}</span>
                        <span className="text-[12px] leading-none mb-0.5">✓✓</span>
                      </div>
                    </div>

                    {/* Sender Avatar */}
                    <button
                      onClick={() => handleUserClick(message.sender, message.senderName)}
                      className="cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95 shrink-0"
                      title="View your profile"
                    >
                      <Avatar user={user} className="w-10 h-10" />
                    </button>
                  </div>
                );
              } else {
                // Received message (light gray bubble, black text, align left, sender name inside, avatar on left)
                const senderMemberObj = selectedGroup?.members.find((m) => m._id === message.sender);
                return (
                  <div
                    key={message._id || `${message.createdAt}-${index}`}
                    className="flex justify-start items-end gap-3 mb-4 group/msg animate-in fade-in slide-in-from-bottom-2 duration-200"
                  >
                    {/* Sender Avatar */}
                    <button
                      onClick={() => handleUserClick(message.sender, message.senderName)}
                      className="cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95 shrink-0"
                      title={`View ${message.senderName}'s profile`}
                    >
                      <Avatar
                        user={senderMemberObj || { _id: message.sender, name: message.senderName }}
                        className="w-10 h-10"
                      />
                    </button>

                    {/* Received bubble */}
                    <div className="relative max-w-[75%] bg-[#f3f4f6] text-black rounded-[20px] rounded-bl-sm px-4 py-3 shadow-sm hover:shadow-md transition-shadow">
                      {/* Name inside */}
                      <button
                        onClick={() => handleUserClick(message.sender, message.senderName)}
                        className="block text-left text-xs font-bold text-black/85 hover:text-[#2563eb] mb-1 focus:outline-none transition-colors"
                      >
                        {message.senderName}
                      </button>
                      
                      <p className="text-sm leading-relaxed text-gray-800 whitespace-pre-wrap">{message.text}</p>
                      
                      {/* Time and Ticks (blue) */}
                      <div className="flex items-center justify-end gap-1 text-[10px] text-[#2563eb] font-bold select-none mt-1.5">
                        <span>{formatMessageTime(message.createdAt)}</span>
                        <span className="text-[12px] leading-none mb-0.5">✓✓</span>
                      </div>
                    </div>
                  </div>
                );
              }
            })}
            <div ref={messagesEnd} />
          </div>

          {/* Form */}
          <form
            onSubmit={sendMessage}
            className="flex gap-3 border-t border-black/5 p-4 shrink-0 bg-white"
          >
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              disabled={!selectedGroup}
              placeholder={
                selectedGroup ? "Share a thought..." : "Choose a room"
              }
              className="min-w-0 flex-1 rounded-2xl bg-[#f1f7f6] px-4 py-3 outline-none ring-black/10 focus:ring-2"
            />
            <button
              title="Send message"
              disabled={!selectedGroup}
              className="rounded-2xl bg-black px-4 py-3 text-white disabled:opacity-30 flex items-center justify-center hover:bg-black/80 transition-all cursor-pointer"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      </div>

      {/* POPUP: Create Group Chat Room */}
      {showCreate && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={createGroup}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="mb-5 flex justify-between">
              <h2 className="text-2xl font-black">New chat room</h2>
              <button
                type="button"
                title="Close"
                onClick={() => setShowCreate(false)}
                className="cursor-pointer rounded-full p-1 hover:bg-black/5"
              >
                <X />
              </button>
            </div>
            <input
              required
              value={newGroup.name}
              onChange={(event) =>
                setNewGroup({ ...newGroup, name: event.target.value })
              }
              placeholder="Room name"
              className="mb-3 w-full rounded-xl bg-[#f1f7f6] px-4 py-3 outline-none"
            />
            <input
              required
              value={newGroup.type}
              onChange={(event) =>
                setNewGroup({ ...newGroup, type: event.target.value })
              }
              placeholder="Type, e.g. Stoicism"
              className="mb-4 w-full rounded-xl bg-[#f1f7f6] px-4 py-3 outline-none"
            />
            <p className="mb-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
              Everyone in Sophia Circle will be able to see and join this room.
            </p>
            <button className="w-full cursor-pointer rounded-2xl bg-blue-600 py-3 font-bold text-white transition hover:bg-blue-700">
              Create room
            </button>
          </form>
        </div>
      )}

      {/* DETAILED USER PROFILE MODAL */}
      {profileToShow && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setProfileToShow(null)}
          />

          {/* Card */}
          <div className="relative w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-black/5">
            {/* Design header */}
            <div className="h-28 bg-[#84B179] relative flex items-end justify-center">
              {/* Close Button */}
              <button
                onClick={() => setProfileToShow(null)}
                className="absolute top-4 right-4 p-2 bg-black/15 hover:bg-black/25 text-white rounded-full transition-colors cursor-pointer"
                title="Close"
              >
                <X size={16} />
              </button>
              {/* Avatar breaking boundaries */}
              <div className="translate-y-1/2 border-4 border-white rounded-full shadow-lg">
                <Avatar user={profileToShow} className="w-24 h-24 text-2xl font-bold" />
              </div>
            </div>

            {/* Profile Fields */}
            <div className="pt-16 pb-8 px-6 text-center">
              <h3 className="text-2xl font-black text-black mb-1 leading-tight">{profileToShow.name}</h3>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-yellow-800 text-white px-3 py-1 rounded-full mb-6">
                {profileToShow.role || "Member"}
              </span>

              <div className="space-y-4 border-t border-black/5 pt-6 text-left">
                {/* Email (Always shown) */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-black/40 flex items-center gap-1 select-none">
                    <Mail size={10} /> Email address
                  </span>
                  <span className="font-semibold text-black bg-black/5 px-4 py-2.5 rounded-xl break-all">
                    {profileToShow.email}
                  </span>
                </div>

                {/* Age & Gender Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-black/40 flex items-center gap-1 select-none">
                      <Calendar size={10} /> Age
                    </span>
                    <span className="font-semibold text-black bg-black/5 px-4 py-2.5 rounded-xl">
                      {profileToShow.age || "Not Specified"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-black/40 flex items-center gap-1 select-none">
                      <UserIcon size={10} /> Gender
                    </span>
                    <span className="font-semibold text-black bg-black/5 px-4 py-2.5 rounded-xl capitalize">
                      {profileToShow.gender || "Not Specified"}
                    </span>
                  </div>
                </div>

                {/* Location */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-black/40 flex items-center gap-1 select-none">
                    <MapPin size={10} /> Location
                  </span>
                  <span className="font-semibold text-black bg-black/5 px-4 py-2.5 rounded-xl">
                    {profileToShow.city && profileToShow.country
                      ? `${profileToShow.city}, ${profileToShow.country}`
                      : profileToShow.city || profileToShow.country || "Not Specified"}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setProfileToShow(null)}
                className="mt-8 w-full py-4 bg-black hover:bg-black/80 font-bold text-white rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POPUP: ALL MEMBERS POPUP LIST */}
      {showMembersList && selectedGroup && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setShowMembersList(false)}
          />

          <div className="relative w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-black/5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-black text-black">Room Members</h2>
              <button
                onClick={() => setShowMembersList(false)}
                className="p-2 hover:bg-black/5 rounded-full transition-colors cursor-pointer"
                title="Close"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-black/40 mb-4 select-none">
              {selectedGroup.members.length} members in this chat room
            </p>

            <div className="space-y-2.5 max-h-87.5 overflow-y-auto pr-1">
              {selectedGroup.members.map((member) => (
                <button
                  key={member._id}
                  onClick={() => {
                    handleUserClick(member._id, member.name);
                    setShowMembersList(false);
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-2xl bg-[#f1f7f6] hover:bg-[#e4f0ee] transition-all text-left cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <Avatar user={member} className="w-10 h-10" />
                    <div>
                      <strong className="block text-sm text-black group-hover:text-[#2563eb] transition-colors">
                        {member.name}
                      </strong>
                      <span className="text-[10px] text-black/50 font-medium">{member.email}</span>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 bg-black/5 rounded-full font-bold text-black uppercase tracking-wider">
                    {member.role || "Member"}
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowMembersList(false)}
              className="mt-6 w-full py-3.5 bg-black hover:bg-black/80 font-bold text-white rounded-2xl transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
