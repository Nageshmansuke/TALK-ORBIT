export const HOST = import.meta.env.PROD
  ? ""
  : import.meta.env.VITE_SERVER_URL || "http://localhost:8747";
export const SOCKET_HOST =
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_SERVER_URL ||
  (import.meta.env.PROD ? "" : "http://localhost:8747");

export const AUTH_ROUTES = "/api/auth";
export const LOGIN_ROUTE = `${AUTH_ROUTES}/login`;
export const SIGNUP_ROUTE = `${AUTH_ROUTES}/signup`;
export const GET_USERINFO_ROUTE = `${AUTH_ROUTES}/userinfo`;
export const LOGOUT_ROUTE = `${AUTH_ROUTES}/logout`;
export const UPDATE_PROFLE_ROUTE = `${AUTH_ROUTES}/update-profile`;
export const ADD_PROFILE_IMAGE_ROUTE = `${AUTH_ROUTES}/add-profile-image`;
export const REMOVE_PROFILE_IMAGE_ROUTE = `${AUTH_ROUTES}/remove-profile-image`;
export const REFRESH_TOKEN_ROUTE = `${AUTH_ROUTES}/refresh`;
export const SOCKET_TOKEN_ROUTE = `${AUTH_ROUTES}/socket-token`;
export const FORGOT_PASSWORD_ROUTE = `${AUTH_ROUTES}/forgot-password`;
export const RESET_PASSWORD_ROUTE = `${AUTH_ROUTES}/reset-password`;
export const VERIFY_EMAIL_ROUTE = `${AUTH_ROUTES}/verify-email`;
export const CHANGE_PASSWORD_ROUTE = `${AUTH_ROUTES}/change-password`;
export const GET_USER_BY_ID = `${AUTH_ROUTES}/user`;

export const MESSAGES_ROUTES = "/api/messages";
export const FETCH_ALL_MESSAGES_ROUTE = `${MESSAGES_ROUTES}/get-messages`;
export const UPLOAD_FILE = `${MESSAGES_ROUTES}/upload-file`;
export const EDIT_MESSAGE_ROUTE = `${MESSAGES_ROUTES}/edit`;
export const DELETE_MESSAGE_ROUTE = `${MESSAGES_ROUTES}/delete`;
export const REACT_MESSAGE_ROUTE = `${MESSAGES_ROUTES}/react`;
export const PIN_MESSAGE_ROUTE = `${MESSAGES_ROUTES}/pin`;
export const STAR_MESSAGE_ROUTE = `${MESSAGES_ROUTES}/star`;
export const READ_MESSAGES_ROUTE = `${MESSAGES_ROUTES}/read`;
export const CLEAR_CHAT_ROUTE = `${MESSAGES_ROUTES}/clear`;
export const REPORT_MESSAGE_ROUTE = `${MESSAGES_ROUTES}/report`;
export const SEARCH_MESSAGES_ROUTE = `${MESSAGES_ROUTES}/search`;

export const CHANNEL_ROUTES = "/api/channel";
export const CREATE_CHANNEL = `${CHANNEL_ROUTES}/create-channel`;
export const GET_USER_CHANNELS = `${CHANNEL_ROUTES}/get-user-channels`;
export const GET_CHANNEL_MESSAGES = `${CHANNEL_ROUTES}/get-channel-messages`;
export const JOIN_CHANNEL = `${CHANNEL_ROUTES}/join`;

export const CONTACTS_ROUTES = "/api/contacts";
export const SEARCH_CONTACTS_ROUTES = `${CONTACTS_ROUTES}/search`;
export const GET_CONTACTS_WITH_MESSAGES_ROUTE = `${CONTACTS_ROUTES}/get-contacts-for-list`;
export const GET_ALL_CONTACTS = `${CONTACTS_ROUTES}/all-contacts`;
export const FRIEND_REQUEST_ROUTE = `${CONTACTS_ROUTES}/friend-request`;
export const FRIEND_RESPOND_ROUTE = `${CONTACTS_ROUTES}/friend-request/respond`;
export const FRIENDS_ROUTE = `${CONTACTS_ROUTES}/friends`;
export const FRIEND_REQUESTS_ROUTE = `${CONTACTS_ROUTES}/friend-requests`;
export const SUGGESTIONS_ROUTE = `${CONTACTS_ROUTES}/suggestions`;
export const CHAT_META_ROUTE = `${CONTACTS_ROUTES}/chat-meta`;
export const BLOCK_USER_ROUTE = `${CONTACTS_ROUTES}/block`;

export const SETTINGS_ROUTE = "/api/settings";
export const NOTIFICATIONS_ROUTE = "/api/notifications";
export const CALLS_ROUTE = "/api/calls";
export const CALL_HISTORY_ROUTE = `${CALLS_ROUTE}/history`;
export const CALL_INITIATE_ROUTE = `${CALLS_ROUTE}/initiate`;
export const CALL_STATUS_ROUTE = `${CALLS_ROUTE}/status`;

export const MESSAGE_TYPES = {
  TEXT: "text",
  FILE: "file",
  AUDIO: "audio",
  SYSTEM: "system",
};

// backward-compat alias
export const CONTACTS_ROTUES = CONTACTS_ROUTES;
