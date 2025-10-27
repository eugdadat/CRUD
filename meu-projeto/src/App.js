import React, { useState, useEffect } from 'react';
import './App.css';

const teacherService = {
  getAllTeachers: () => {
    const teachers = localStorage.getItem('teachers');
    return teachers ? JSON.parse(teachers) : [];
  },
  
  saveTeachers: (teachers) => {
    localStorage.setItem('teachers', JSON.stringify(teachers));
  },
  
  createTeacher: (teacher) => {
    const teachers = teacherService.getAllTeachers();
    const newTeacher = {
      id: Date.now().toString(),
      ...teacher,
      createdAt: new Date().toISOString()
    };
    teachers.push(newTeacher);
    teacherService.saveTeachers(teachers);
    return newTeacher;
  },
  
  getTeacherById: (id) => {
    const teachers = teacherService.getAllTeachers();
    return teachers.find(teacher => teacher.id === id);
  },
  
  updateTeacher: (id, teacherData) => {
    const teachers = teacherService.getAllTeachers();
    const index = teachers.findIndex(teacher => teacher.id === id);
    if (index !== -1) {
      teachers[index] = { ...teachers[index], ...teacherData };
      teacherService.saveTeachers(teachers);
      return teachers[index];
    }
    return null;
  },
  
  deleteTeacher: (id) => {
    const teachers = teacherService.getAllTeachers();
    const filteredTeachers = teachers.filter(teacher => teacher.id !== id);
    teacherService.saveTeachers(filteredTeachers);
  }
};

function App() {
  const [teachers, setTeachers] = useState([]);
  const [currentView, setCurrentView] = useState('list'); // 'list', 'create', 'edit'
  const [currentTeacher, setCurrentTeacher] = useState(null);
  const [formData, setFormData] = useState({
    nomeCompleto: '',
    cpf: '',
    matricula: '',
    formacao: '',
    email: '',
    telefone: '',
    logradouro: '',
    numero: '',
    complemento: '',
    cidade: '',
    cep: '',
    uf: ''
  });

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = () => {
    const allTeachers = teacherService.getAllTeachers();
    setTeachers(allTeachers);
  };

  const showList = () => {
    setCurrentView('list');
    setCurrentTeacher(null);
    resetForm();
    loadTeachers();
  };

  const showCreate = () => {
    setCurrentView('create');
    resetForm();
  };

  const showEdit = (teacher) => {
    setCurrentView('edit');
    setCurrentTeacher(teacher);
    setFormData(teacher);
  };

  const resetForm = () => {
    setFormData({
      nomeCompleto: '',
      cpf: '',
      matricula: '',
      formacao: '',
      email: '',
      telefone: '',
      logradouro: '',
      numero: '',
      complemento: '',
      cidade: '',
      cep: '',
      uf: ''
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const applyMask = (value, type) => {
    const numbers = value.replace(/\D/g, '');
    
    switch(type) {
      case 'cpf':
        return numbers
          .replace(/(\d{3})(\d)/, '$1.$2')
          .replace(/(\d{3})(\d)/, '$1.$2')
          .replace(/(\d{3})(\d{1,2})/, '$1-$2')
          .replace(/(-\d{2})\d+?$/, '$1');
      
      case 'cep':
        return numbers
          .replace(/(\d{5})(\d)/, '$1-$2')
          .replace(/(-\d{3})\d+?$/, '$1');
      
      case 'telefone':
        return numbers
          .replace(/(\d{2})(\d)/, '($1) $2')
          .replace(/(\d{5})(\d)/, '$1-$2')
          .replace(/(-\d{4})\d+?$/, '$1');
      
      default:
        return value;
    }
  };

  const handleCpfChange = (e) => {
    const maskedValue = applyMask(e.target.value, 'cpf');
    setFormData(prev => ({ ...prev, cpf: maskedValue }));
  };

  const handleCepChange = (e) => {
    const maskedValue = applyMask(e.target.value, 'cep');
    setFormData(prev => ({ ...prev, cep: maskedValue }));
  };

  const handlePhoneChange = (e) => {
    const maskedValue = applyMask(e.target.value, 'telefone');
    setFormData(prev => ({ ...prev, telefone: maskedValue }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (currentView === 'create') {
      teacherService.createTeacher(formData);
    } else if (currentView === 'edit' && currentTeacher) {
      teacherService.updateTeacher(currentTeacher.id, formData);
    }
    
    showList();
  };

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja excluir este professor?')) {
      teacherService.deleteTeacher(id);
      loadTeachers();
    }
  };

  const areasFormacao = [
    'Ciências Exatas',
    'Ciências Humanas', 
    'Ciências Biológicas',
    'Linguagens e Códigos',
    'Artes',
    'Educação Física'
  ];

  const estados = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  const renderHeader = () => (
    <header className="header">
      <div className="header-content">
        <h1>📚 Sistema de Professores</h1>
        <nav className="nav">
          <button 
            onClick={showList}
            className={currentView === 'list' ? 'active' : ''}
          >
            Lista de Professores
          </button>
          <button 
            onClick={showCreate}
            className={currentView === 'create' ? 'active' : ''}
          >
            Cadastrar Professor
          </button>
        </nav>
      </div>
    </header>
  );

  const renderHome = () => (
    <div className="home-container">
      <h1>Bem-vindo ao Sistema de Professores</h1>
      <p>Gerencie o cadastro de professores de forma simples e eficiente</p>
      <div className="home-actions">
        <button onClick={showList} className="btn btn-primary">
          Ver Professores
        </button>
        <button onClick={showCreate} className="btn btn-success">
          Cadastrar Professor
        </button>
      </div>
    </div>
  );

  const renderForm = () => (
    <div className="form-container">
      <h2>{currentView === 'create' ? 'Cadastrar Professor' : 'Editar Professor'}</h2>
      
      <form onSubmit={handleSubmit}>
        <h3>Dados Pessoais/Profissionais</h3>
        
        <div className="form-group">
          <label>Nome Completo *</label>
          <input
            type="text"
            name="nomeCompleto"
            value={formData.nomeCompleto}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>CPF *</label>
            <input
              type="text"
              name="cpf"
              value={formData.cpf}
              onChange={handleCpfChange}
              placeholder="000.000.000-00"
              maxLength="14"
              required
            />
          </div>

          <div className="form-group">
            <label>Matrícula *</label>
            <input
              type="text"
              name="matricula"
              value={formData.matricula}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Formação *</label>
          <select
            name="formacao"
            value={formData.formacao}
            onChange={handleChange}
            required
          >
            <option value="">Selecione</option>
            {areasFormacao.map(area => (
              <option key={area} value={area}>{area}</option>
            ))}
          </select>
        </div>

        <h3>Contatos</h3>
        
        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Telefone *</label>
          <input
            type="text"
            name="telefone"
            value={formData.telefone}
            onChange={handlePhoneChange}
            placeholder="(00) 00000-0000"
            maxLength="15"
            required
          />
        </div>

        <h3>Endereço</h3>
        
        <div className="form-group">
          <label>Logradouro *</label>
          <input
            type="text"
            name="logradouro"
            value={formData.logradouro}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Número *</label>
            <input
              type="text"
              name="numero"
              value={formData.numero}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Complemento</label>
            <input
              type="text"
              name="complemento"
              value={formData.complemento}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Cidade *</label>
            <input
              type="text"
              name="cidade"
              value={formData.cidade}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>CEP *</label>
            <input
              type="text"
              name="cep"
              value={formData.cep}
              onChange={handleCepChange}
              placeholder="00000-000"
              maxLength="9"
              required
            />
          </div>

          <div className="form-group">
            <label>UF *</label>
            <select
              name="uf"
              value={formData.uf}
              onChange={handleChange}
              required
            >
              <option value="">Selecione</option>
              {estados.map(uf => (
                <option key={uf} value={uf}>{uf}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {currentView === 'create' ? 'Cadastrar' : 'Atualizar'}
          </button>
          <button type="button" onClick={showList} className="btn btn-secondary">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );

  const renderList = () => (
    <div className="list-container">
      <div className="list-header">
        <h2>Professores Cadastrados</h2>
        <button onClick={showCreate} className="btn btn-success">
          + Novo Professor
        </button>
      </div>

      {teachers.length === 0 ? (
        <div className="empty-state">
          <p>Nenhum professor cadastrado.</p>
          <button onClick={showCreate} className="btn btn-primary">
            Cadastrar Primeiro Professor
          </button>
        </div>
      ) : (
        <div className="teachers-grid">
          {teachers.map(teacher => (
            <div key={teacher.id} className="teacher-card">
              <div className="teacher-info">
                <h3>{teacher.nomeCompleto}</h3>
                <p><strong>Matrícula:</strong> {teacher.matricula}</p>
                <p><strong>Formação:</strong> {teacher.formacao}</p>
                <p><strong>Email:</strong> {teacher.email}</p>
                <p><strong>CPF:</strong> {teacher.cpf}</p>
                <p><strong>Cidade:</strong> {teacher.cidade}-{teacher.uf}</p>
              </div>
              <div className="teacher-actions">
                <button 
                  onClick={() => showEdit(teacher)}
                  className="btn btn-warning"
                >
                  Editar
                </button>
                <button 
                  onClick={() => handleDelete(teacher.id)}
                  className="btn btn-danger"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="App">
      {renderHeader()}
      <div className="container">
        {currentView === 'list' && teachers.length === 0 && renderHome()}
        {currentView === 'list' && teachers.length > 0 && renderList()}
        {(currentView === 'create' || currentView === 'edit') && renderForm()}
      </div>
    </div>
  );
}

export default App;