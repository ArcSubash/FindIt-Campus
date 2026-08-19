import axios from "axios";

async function test() {
  try {
    const res = await axios.post("http://localhost:8080/api/items/upload-image", {
      // we can't easily send multipart from node like this, but let's just make a mock server instead
    });
  } catch (e) {
  }
}
test();
