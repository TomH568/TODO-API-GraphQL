function isCorrectformat(date) {
    const regex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/; // correct format for MariaDB

    if (!regex.test(date)) {
        return false;
    } else {
        return true;
    }
}

export function formatDate(date = null) {
    if (isCorrectformat(date)) { // if date is already in correct format
        return date
    }

    let newDate;

    if (date === null) {
        return null;
    } else {
        const convertedDate = Number(date); // convert to number incase date was inputed as a string
        if (isNaN(convertedDate)) {
            return null; // incase conversion fails
        } else {
            newDate = new Date(convertedDate);
        }
    }

    return (
    `${newDate.getFullYear()}-` +
    `${String(newDate.getMonth() + 1).padStart(2, '0')}-` +
    `${String(newDate.getDate()).padStart(2, '0')} ` +
    `${String(newDate.getHours()).padStart(2, '0')}:` +
    `${String(newDate.getMinutes()).padStart(2, '0')}:` +
    `${String(newDate.getSeconds()).padStart(2, '0')}`
    ); // used AI here to get the formating correct
}