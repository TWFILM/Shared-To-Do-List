import React, { useEffect } from 'react';
import '../static/Home.css';

const Home = (props: { username: string }) => {
    useEffect(() => {
    document.title = "Home";
    }, []);
    return (
        <div>
            {props.username ? 'Hi ' + props.username : 'You are not logged in'}
        </div>
    );
};

export default Home;