function fetchModel(url) {
  return fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(
          `Request failed with status ${response.status}`
        );
      }

      return response.json();
    });
}

export default fetchModel;