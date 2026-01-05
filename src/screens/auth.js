export let CURRENT_USER = {
    username: '', 
    password: '' 
};

export const setCredential = (username, password) => {
    CURRENT_USER.username = username;
    CURRENT_USER.password = password;
};

export const logout = () => {
    CURRENT_USER.username = '';
    CURRENT_USER.password = '';
};