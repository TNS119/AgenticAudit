export const PRESETS = [
  {
    name: 'Python — SQL Injection (CWE-89)',
    language: 'python',
    vulnerability: 'SQL Injection',
    code: `import mysql.connector

def authenticate_user(username, password):
    db = mysql.connector.connect(host="localhost", user="root", password="secret", database="corp_db")
    cursor = db.cursor()

    # VULNERABLE: Direct string interpolation into SQL query string
    query = f"SELECT * FROM users WHERE username = '{username}' AND password = '{password}'"
    print(f"Executing Query: {query}")
    
    cursor.execute(query)
    user = cursor.fetchone()
    return user
`
  },
  {
    name: 'JavaScript / Node — Command Injection (CWE-78)',
    language: 'javascript',
    vulnerability: 'Command Injection',
    code: `const { exec } = require('child_process');
const express = require('express');
const app = express();

app.get('/api/ping', (req, res) => {
    const host = req.query.host;

    // VULNERABLE: Unsanitized user parameter passed directly into shell execution
    exec(\`ping -c 1 \${host}\`, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).send(error.message);
        }
        res.send(stdout);
    });
});
`
  },
  {
    name: 'Python — Path Traversal (CWE-22)',
    language: 'python',
    vulnerability: 'Path Traversal',
    code: `import os
from flask import Flask, request, send_file

app = Flask(__name__)

@app.route('/download')
def download_user_file():
    filename = request.args.get('filename')

    # VULNERABLE: Direct path concatenation without checking for ../ path traversal
    file_path = os.path.join('/var/app/uploads/', filename)
    
    if os.path.exists(file_path):
        with open(file_path, 'r') as f:
            content = f.read()
        return content
    return "File not found", 4404
`
  },
  {
    name: 'React / JS — Cross-Site Scripting (CWE-79)',
    language: 'javascript',
    vulnerability: 'XSS',
    code: `import React from 'react';

export function UserBioCard({ userComment }) {
  // VULNERABLE: Directly injecting raw unescaped HTML string into the DOM
  return (
    <div className="bio-card">
      <h2>User Information</h2>
      <div 
        dangerouslySetInnerHTML={{ __html: userComment }} 
      />
    </div>
  );
}
`
  }
];
