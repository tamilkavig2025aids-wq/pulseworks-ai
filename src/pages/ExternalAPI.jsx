import { useEffect, useState } from "react";
import api from "../services/api";

function ExternalAPI() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchPosts() {
      try {
        const response = await api.get("/posts");
        setPosts(response.data.slice(0, 10));
      } catch (error) {
        setError("Unable to load posts. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  return (
    <main className="main-content">
      <h1>External API</h1>
      <p>Posts fetched from JSONPlaceholder.</p>

      {loading && <p>Loading posts...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && (
        <div className="task-list">
          {posts.map((post) => (
            <div className="task-card" key={post.id}>
              <h3>{post.title}</h3>
              <p>{post.body}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default ExternalAPI;
