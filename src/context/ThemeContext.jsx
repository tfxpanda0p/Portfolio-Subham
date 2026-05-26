import React, { Component } from 'react';
import { interval, Subject, EMPTY } from "rxjs";
import { switchMap, startWith } from "rxjs/operators";

// Theme large background images
import js from '../assets/js.png';
import node from '../assets/node.png';
import ts from '../assets/typescript.png';
import mongodb from '../assets/mongodb.jpg';
import postgres from '../assets/postgresql.jpg';
import redis from '../assets/redis.png';
import docker from '../assets/Docker.jpg';
import react from '../assets/React.jpg';

// Theme small logos
import jsSmall from '../assets/small-logo/js.png';
import reactSmall from '../assets/small-logo/react.png';
import nodeSmall from '../assets/small-logo/nodejs.png';
import tsSmall from '../assets/small-logo/typescript.png';
import mongodbSmall from '../assets/small-logo/mongodb.png';
import postgresSmall from '../assets/small-logo/postgres.png';
import redisSmall from '../assets/small-logo/redis.png';
import dockerSmall from '../assets/small-logo/docker.png';

export const THEMES = {
    'javascript': {
        backgroundImage: js,
        smallLogo: jsSmall,
        linearGradient: createLinearGradient('#F7E018', '#1a1a1a'),
        primaryColor: '#F7E018',
        color: '#1a1a1a'
    },
    'node': {
        backgroundImage: node,
        smallLogo: nodeSmall,
        linearGradient: createLinearGradient('#80BD01', '#333333'),
        primaryColor: '#80BD01',
        color: '#333333'
    },
    'typescript': {
        backgroundImage: ts,
        smallLogo: tsSmall,
        linearGradient: createLinearGradient('#3178C6', '#1e1e1e'),
        primaryColor: '#3178C6',
        color: '#ffffff'
    },
    'mongodb': {
        backgroundImage: mongodb,
        smallLogo: mongodbSmall,
        linearGradient: createLinearGradient('#00ED64', '#111111'),
        primaryColor: '#00ED64',
        color: '#111111'
    },
    'postgresql': {
        backgroundImage: postgres,
        smallLogo: postgresSmall,
        linearGradient: createLinearGradient('#336791', '#1a1a2e'),
        primaryColor: '#336791',
        color: '#ffffff'
    },
    'redis': {
        backgroundImage: redis,
        smallLogo: redisSmall,
        linearGradient: createLinearGradient('#DC382D', '#1a1a1a'),
        primaryColor: '#DC382D',
        color: '#ffffff'
    },
    'docker': {
        backgroundImage: docker,
        smallLogo: dockerSmall,
        linearGradient: createLinearGradient('#0DB7ED', '#0f172a'),
        primaryColor: '#0DB7ED',
        color: '#ffffff'
    },
    'react': {
        backgroundImage: react,
        smallLogo: reactSmall,
        linearGradient: createLinearGradient('#61dafb', '#222222'),
        primaryColor: '#61dafb',
        color: '#222222'
    }
};

function createLinearGradient(color1, color2) {
    return `linear-gradient(to bottom right, ${color1} 0%, ${color2} 100%)`;
}

const themeChangeTimer$ = new Subject();

const ThemeContext = React.createContext();

class ThemeProvider extends Component {
    state = {
        ...THEMES.javascript,
        type: 'javascript',
        animate: false,
        darkMode: false // default to standard light/white theme
    };

    subscription = null;

    componentDidMount() {
        this.setThemeColors(THEMES.javascript);

        this.subscription = themeChangeTimer$.pipe(
            startWith(true),
            switchMap(val => val ? interval(4 * 1000) : EMPTY)
        ).subscribe(() => {
            const themesKeys = [
                'javascript',
                'node',
                'typescript',
                'mongodb',
                'postgresql',
                'redis',
                'docker',
                'react'
            ];

            const currentIndex = themesKeys.indexOf(this.state.type);
            const nextIndex = (currentIndex + 1) % themesKeys.length;
            const nextKey = themesKeys[nextIndex];

            this.changeTheme(nextKey);
        });
    }

    componentWillUnmount() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }

    changeTheme = (type) => {
        if (THEMES[type]) {
            this.setState(state => {
                this.setThemeColors(THEMES[type]);

                if (state.type !== type) {
                    return {
                        ...state, // preserve existing properties like darkMode
                        ...THEMES[type],
                        animate: true,
                        type
                    };
                }

                return state;
            });
        }
    };

    stopThemeChangeTimer = () => {
        themeChangeTimer$.next(false);
    };

    startThemeChangeTimer = () => {
        themeChangeTimer$.next(true);
    };

    toggleDarkMode = () => {
        this.setState(state => ({
            darkMode: !state.darkMode
        }));
    };

    setThemeColors(theme) {
        // Enable smooth interpolation on the CSS custom property
        document.documentElement.style.transition =
            '--primary-color 2000ms cubic-bezier(0.4, 0, 0.2, 1), --secondary-color 2000ms cubic-bezier(0.4, 0, 0.2, 1)';
        document.documentElement.style.setProperty('--primary-color', theme.primaryColor);
        document.documentElement.style.setProperty('--secondary-color', theme.color);
    }

    render() {
        return (
            <ThemeContext.Provider value={{
                ...this.state,
                changeTheme: this.changeTheme,
                stopThemeChangeTimer: this.stopThemeChangeTimer,
                startThemeChangeTimer: this.startThemeChangeTimer,
                toggleDarkMode: this.toggleDarkMode
            }}>
                {this.props.children}
            </ThemeContext.Provider>
        );
    }
}

const ThemeConsumer = ThemeContext.Consumer;

export { ThemeProvider, ThemeConsumer, ThemeContext };
